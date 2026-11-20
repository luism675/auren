"use client";

import { type ChangeEvent, type ReactNode, useId, useRef, useState } from "react";
import { Controller, useForm, useWatch, type FieldPath } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Check, ImageIcon, RotateCcw, Trash2, Upload } from "lucide-react";
import { COLORES_PRESET, actualizarConfiguracionSchema, type ActualizarConfiguracionInput, type ConfiguracionEmpresaDto } from "../../contracts";
import { useActualizarConfiguracion, useSubirLogo } from "../hooks/use-configuracion";
import { PreviewMarca } from "./preview-marca";
import { SeccionLegalDatos } from "./seccion-legal-datos";
import { ApiError } from "@/shared/presentation/api-client";
import { formatFechaHora } from "@/shared/presentation/format";
import { Button } from "@/shared/presentation/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/shared/presentation/ui/card";
import { Input } from "@/shared/presentation/ui/input";
import { Label } from "@/shared/presentation/ui/label";
import { toast } from "@/shared/presentation/ui/toast";
import { cn } from "@/shared/presentation/ui/utils";

const MAX_LOGO_BYTES = 2 * 1024 * 1024;
const ALLOWED_LOGO_TYPES = new Set(["image/png", "image/jpeg", "image/webp", "image/svg+xml"]);
const HEX_COLOR_REGEX = /^#[0-9A-Fa-f]{6}$/;
const COLOR_DEFAULT = "#0F3D2E";

const CAMPOS_EMPRESA: ReadonlyArray<{ name: "nombre" | "nit" | "telefono" | "correo" | "direccion"; label: string; placeholder: string; type?: string; inputMode?: "tel" | "email"; fullWidth?: boolean }> = [
  { name: "nombre", label: "Nombre o razón social", placeholder: "Ej. Auren Control de Plagas S.A.S.", fullWidth: true },
  { name: "nit", label: "NIT", placeholder: "Ej. 901.482.910-4" },
  { name: "telefono", label: "Teléfono", placeholder: "Ej. 300 514 8899", type: "tel", inputMode: "tel" },
  { name: "correo", label: "Correo electrónico", placeholder: "Ej. contacto@aurencontrol.co", type: "email", inputMode: "email" },
  { name: "direccion", label: "Dirección", placeholder: "Ej. Carrera 43A # 14-109, Medellín" },
];

function describedBy(id: string, hasError: boolean, hasHint = false): string | undefined {
  if (!hasError && !hasHint) return undefined;
  return [hasHint ? `${id}-hint` : "", hasError ? `${id}-error` : ""].filter(Boolean).join(" ");
}

function leerArchivoComoDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => (typeof reader.result === "string" ? resolve(reader.result) : reject(new Error("No pudimos procesar el archivo seleccionado.")));
    reader.onerror = () => reject(new Error("No pudimos leer la imagen seleccionada."));
    reader.readAsDataURL(file);
  });
}

function Campo({ id, label, hint, error, className, children }: { id: string; label: string; hint?: string; error?: string; className?: string; children: ReactNode }) {
  return (
    <div className={cn("space-y-1.5", className)}>
      <Label htmlFor={id}>{label}</Label>
      {children}
      {hint ? <p id={`${id}-hint`} className="text-xs text-muted-foreground">{hint}</p> : null}
      {error ? <p id={`${id}-error`} role="alert" className="text-xs text-destructive">{error}</p> : null}
    </div>
  );
}

export function FormularioConfiguracion({ configuracion }: { configuracion: ConfiguracionEmpresaDto }) {
  const baseId = useId();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [logoError, setLogoError] = useState<string | null>(null);
  const actualizar = useActualizarConfiguracion();
  const subirLogo = useSubirLogo();

  const defaultValues: ActualizarConfiguracionInput = {
    nombre: configuracion.nombre,
    nit: configuracion.nit ?? "",
    telefono: configuracion.telefono ?? "",
    correo: configuracion.correo ?? "",
    direccion: configuracion.direccion ?? "",
    colorPrimario: configuracion.colorPrimario,
    textoCertificado: configuracion.textoCertificado ?? "",
    diasVigenciaPortal: configuracion.diasVigenciaPortal,
    politicaDatosUrl: configuracion.politicaDatosUrl ?? "",
    correoHabeasData: configuracion.correoHabeasData ?? "",
    avisoTratamientoDatos: configuracion.avisoTratamientoDatos ?? "",
  };

  const { register, control, handleSubmit, setError, formState: { errors } } = useForm<ActualizarConfiguracionInput>({
    resolver: zodResolver(actualizarConfiguracionSchema),
    mode: "onTouched",
    defaultValues,
  });

  const watched = useWatch({ control });
  const isBusy = actualizar.isPending || subirLogo.isPending;

  function failLogo(msg: string) {
    setLogoError(msg);
    toast.error(msg);
  }

  async function subirDataUrl(dataUrl: string, exitoMsg: string, fallbackError: string) {
    setLogoError(null);
    try {
      await subirLogo.mutateAsync({ dataUrl });
      toast.success(exitoMsg);
    } catch (error) {
      failLogo(error instanceof ApiError ? error.message : fallbackError);
    }
  }

  async function handleLogoChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    if (!ALLOWED_LOGO_TYPES.has(file.type)) return failLogo("Formato no válido. Usa PNG, JPG, WebP o SVG.");
    if (file.size > MAX_LOGO_BYTES) return failLogo("El logotipo supera el máximo de 2 MB.");
    try {
      const dataUrl = await leerArchivoComoDataUrl(file);
      await subirDataUrl(dataUrl, "Logotipo actualizado", "No pudimos subir el logotipo. Intenta de nuevo.");
    } catch (error) {
      failLogo(error instanceof Error ? error.message : "No pudimos leer la imagen seleccionada.");
    }
  }

  async function onSubmit(values: ActualizarConfiguracionInput) {
    try {
      const updated = await actualizar.mutateAsync(values);
      if (typeof document !== "undefined") {
        document.documentElement.style.setProperty("--primary", updated.colorPrimario);
        document.documentElement.style.setProperty("--ring", updated.colorPrimario);
      }
      toast.success("Configuración guardada");
    } catch (error) {
      if (error instanceof ApiError) {
        for (const detail of error.details ?? []) {
          if (detail.path && detail.path in defaultValues) setError(detail.path as FieldPath<ActualizarConfiguracionInput>, { message: detail.message });
        }
        toast.error(error.message);
        return;
      }
      toast.error("No pudimos guardar la configuración. Revisa tu conexión e intenta de nuevo.");
    }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="grid items-start gap-6 lg:grid-cols-[1fr_360px]">
      <div className="space-y-5">
        <Card>
          <CardHeader><CardTitle>Datos de la empresa</CardTitle><CardDescription>Información legal y de contacto para tus clientes y certificados.</CardDescription></CardHeader>
          <CardContent className="grid gap-4 sm:grid-cols-2">
            {CAMPOS_EMPRESA.map((campo) => {
              const id = `${baseId}-${campo.name}`;
              const err = errors[campo.name]?.message;
              return (
                <Campo key={campo.name} id={id} label={campo.label} error={err} className={campo.fullWidth ? "sm:col-span-2" : undefined}>
                  <Input id={id} type={campo.type ?? "text"} inputMode={campo.inputMode} placeholder={campo.placeholder} aria-invalid={Boolean(err)} aria-describedby={describedBy(id, Boolean(err))} {...register(campo.name)} />
                </Campo>
              );
            })}
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle>Marca visual y logotipo</CardTitle><CardDescription>Personaliza el logotipo y el color de acento en el panel y el portal.</CardDescription></CardHeader>
          <CardContent className="space-y-6">
            <div className="space-y-2">
              <Label htmlFor={`${baseId}-logo-trigger`}>Logotipo de la empresa</Label>
              <div className="flex flex-col gap-4 rounded-xl border border-border bg-surface-subtle/40 p-4 sm:flex-row sm:items-center">
                <div className="flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-border bg-card">
                  {configuracion.logoRuta ? (
                    /* eslint-disable-next-line @next/next/no-img-element -- Las URLs data: en base64 no pueden optimizarse estáticamente con next/image */
                    <img src={configuracion.logoRuta} alt={`Logotipo de ${configuracion.nombre}`} className="h-full w-full object-contain p-1.5" />
                  ) : (
                    <ImageIcon className="h-6 w-6 text-muted-foreground" aria-hidden="true" />
                  )}
                </div>
                <div className="min-w-0 flex-1 space-y-2">
                  <input ref={fileInputRef} type="file" accept="image/png,image/jpeg,image/webp,image/svg+xml" onChange={(e) => void handleLogoChange(e)} tabIndex={-1} className="hidden" />
                  <div className="flex flex-wrap items-center gap-2">
                    <Button id={`${baseId}-logo-trigger`} type="button" variant="outline" size="sm" disabled={subirLogo.isPending} onClick={() => fileInputRef.current?.click()}>
                      <Upload className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                      <span>{subirLogo.isPending ? "Actualizando..." : configuracion.logoRuta ? "Cambiar logotipo" : "Subir logotipo"}</span>
                    </Button>
                    {configuracion.logoRuta ? (
                      <Button type="button" variant="ghost" size="sm" disabled={subirLogo.isPending} onClick={() => void subirDataUrl("", "Logotipo eliminado", "No pudimos quitar el logotipo. Intenta de nuevo.")} className="text-destructive hover:bg-destructive-soft hover:text-destructive">
                        <Trash2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                        <span>Quitar logotipo</span>
                      </Button>
                    ) : null}
                  </div>
                  <p className="text-xs text-muted-foreground">Formatos PNG, JPG, WebP o SVG. Tamaño máximo de 2 MB.</p>
                  {logoError ? <p role="alert" className="text-xs text-destructive">{logoError}</p> : null}
                </div>
              </div>
            </div>

            <Controller
              name="colorPrimario"
              control={control}
              render={({ field }) => {
                const pickerHex = HEX_COLOR_REGEX.test(field.value.trim()) ? field.value.trim() : COLOR_DEFAULT;
                const valorUpper = field.value.trim().toUpperCase();
                return (
                  <Campo id={`${baseId}-color`} label="Color primario" hint="Elige un tono sugerido o ingresa el código hexadecimal de tu marca." error={errors.colorPrimario?.message}>
                    <div className="space-y-3">
                      <div role="group" aria-label="Colores sugeridos" className="flex flex-wrap items-center gap-2.5">
                        {COLORES_PRESET.map((preset) => {
                          const activo = valorUpper === preset.hex.toUpperCase();
                          return (
                            <button
                              key={preset.hex} type="button" aria-pressed={activo} aria-label={`${preset.nombre} (${preset.hex})`} title={`${preset.nombre} (${preset.hex})`}
                              onClick={() => { field.onChange(preset.hex); field.onBlur(); }} style={{ backgroundColor: preset.hex }}
                              className={cn("flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-black/10 transition-transform duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] active:scale-[0.95] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2", activo && "ring-2 ring-foreground ring-offset-2 ring-offset-card")}
                            >
                              {activo ? <Check className="h-4 w-4 text-white" aria-hidden="true" /> : null}
                            </button>
                          );
                        })}
                      </div>
                      <div className="flex flex-wrap items-center gap-2.5">
                        <input type="color" aria-label="Selector visual de color primario" value={pickerHex} onChange={(e) => { field.onChange(e.target.value.toUpperCase()); field.onBlur(); }} className="h-10 w-12 shrink-0 cursor-pointer rounded-xl border border-input bg-card p-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring" />
                        <Input id={`${baseId}-color`} placeholder="#0F3D2E" maxLength={7} className="w-32 tabular-nums" aria-invalid={Boolean(errors.colorPrimario)} aria-describedby={describedBy(`${baseId}-color`, Boolean(errors.colorPrimario), true)} name={field.name} ref={field.ref} value={field.value} onBlur={field.onBlur} onChange={(e) => field.onChange(e.target.value)} />
                        <Button type="button" variant="outline" size="sm" onClick={() => { field.onChange(COLOR_DEFAULT); field.onBlur(); }}>
                          <RotateCcw className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                          <span>Restaurar #0F3D2E</span>
                        </Button>
                      </div>
                    </div>
                  </Campo>
                );
              }}
            />
          </CardContent>
        </Card>

        <SeccionLegalDatos baseId={baseId} register={register} control={control} errors={errors} />

        <div className="flex flex-col gap-3 rounded-2xl border border-border bg-card p-5 shadow-card sm:flex-row sm:items-center sm:justify-between">
          <p className="text-xs text-muted-foreground tabular-nums">Última actualización: {formatFechaHora(configuracion.updatedAt)}</p>
          <Button type="submit" disabled={isBusy} className="w-full sm:w-auto">{actualizar.isPending ? "Guardando..." : "Guardar cambios"}</Button>
        </div>
      </div>

      <PreviewMarca
        nombre={watched.nombre ?? configuracion.nombre}
        nit={watched.nit ?? ""}
        telefono={watched.telefono ?? ""}
        direccion={watched.direccion ?? ""}
        logoRuta={configuracion.logoRuta}
        colorPrimario={watched.colorPrimario ?? configuracion.colorPrimario}
        textoCertificado={watched.textoCertificado ?? ""}
        diasVigenciaPortal={Math.max(1, watched.diasVigenciaPortal ?? configuracion.diasVigenciaPortal)}
        politicaDatosUrl={watched.politicaDatosUrl ?? ""}
        correoHabeasData={watched.correoHabeasData ?? ""}
        avisoTratamientoDatos={watched.avisoTratamientoDatos ?? ""}
      />
    </form>
  );
}

"use client";

import { forwardRef, type ReactNode } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm, useWatch, type FieldPath } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Building2, Info, User } from "lucide-react";
import {
  crearClienteSchema,
  TIPOS_CLIENTE,
  TIPOS_LUGAR,
  type CrearClienteInput,
} from "../../contracts";
import { useClientes, useCrearCliente } from "../hooks/use-clientes";
import { ApiError } from "@/shared/presentation/api-client";
import { normalizarTelefono } from "@/shared/presentation/format";
import { Button, buttonVariants } from "@/shared/presentation/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/shared/presentation/ui/card";
import { Input, type InputProps } from "@/shared/presentation/ui/input";
import { Label } from "@/shared/presentation/ui/label";
import { Select } from "@/shared/presentation/ui/select";
import { Textarea } from "@/shared/presentation/ui/textarea";
import { toast } from "@/shared/presentation/ui/toast";
import { cn } from "@/shared/presentation/ui/utils";

type SedeFieldName = "direccion" | "barrio" | "municipio" | "linkMaps" | "contactoNombre" | "contactoTelefono";

const SEDE_FIELDS: readonly {
  name: SedeFieldName;
  id: string;
  label: string;
  placeholder: string;
  type?: "url" | "tel";
  fullWidth?: boolean;
}[] = [
  { name: "direccion", id: "sede-direccion", label: "Dirección", placeholder: "Ej. Circular 74 # 39B-18", fullWidth: true },
  { name: "barrio", id: "sede-barrio", label: "Barrio", placeholder: "Ej. Laureles" },
  { name: "municipio", id: "sede-municipio", label: "Municipio o ciudad", placeholder: "Ej. Medellín" },
  { name: "linkMaps", id: "sede-link-maps", label: "Enlace de Google Maps (opcional)", placeholder: "https://maps.google.com/...", type: "url", fullWidth: true },
  { name: "contactoNombre", id: "sede-contacto-nombre", label: "Persona de contacto en sitio", placeholder: "Ej. Martha Lucía Pérez" },
  { name: "contactoTelefono", id: "sede-contacto-telefono", label: "Teléfono de contacto", placeholder: "Ej. 300 514 8899", type: "tel" },
];

const DEFAULT_VALUES: CrearClienteInput = {
  tipo: "PERSONA",
  nombre: "",
  apellido: "",
  razonSocial: "",
  documento: "",
  telefono: "",
  correo: "",
  aceptaContacto: true,
  notas: "",
  sedeInicial: {
    nombre: "Sede principal",
    direccion: "",
    barrio: "",
    municipio: "",
    linkMaps: "",
    tipoLugar: "Casa",
    contactoNombre: "",
    contactoTelefono: "",
    notas: "",
  },
};

function describedBy(id: string, hasError: boolean, hasHint = false): string | undefined {
  if (!hasHint && !hasError) return undefined;
  return [hasHint ? `${id}-hint` : "", hasError ? `${id}-error` : ""].filter(Boolean).join(" ");
}

function Campo({ id, label, error, hint, className, children }: {
  id: string;
  label: string;
  error?: string;
  hint?: string;
  className?: string;
  children: ReactNode;
}) {
  return (
    <div className={cn("space-y-1.5", className)}>
      <Label htmlFor={id}>{label}</Label>
      {children}
      {hint ? <p id={`${id}-hint`} className="text-xs text-muted-foreground">{hint}</p> : null}
      {error ? <p id={`${id}-error`} role="alert" className="text-xs text-destructive">{error}</p> : null}
    </div>
  );
}

interface CampoInputProps extends Omit<InputProps, "id"> {
  id: string;
  label: string;
  error?: string;
  hint?: string;
  containerClassName?: string;
}

const CampoInput = forwardRef<HTMLInputElement, CampoInputProps>(
  ({ id, label, error, hint, containerClassName, ...props }, ref) => (
    <Campo id={id} label={label} error={error} hint={hint} className={containerClassName}>
      <Input
        ref={ref}
        id={id}
        aria-invalid={Boolean(error)}
        aria-describedby={describedBy(id, Boolean(error), Boolean(hint))}
        {...props}
      />
    </Campo>
  ),
);
CampoInput.displayName = "CampoInput";

export function FormularioCliente() {
  const router = useRouter();
  const crearCliente = useCrearCliente();
  const { data: clientesData } = useClientes({});

  const { register, handleSubmit, control, setValue, setError, formState: { errors } } =
    useForm<CrearClienteInput>({
      resolver: zodResolver(crearClienteSchema),
      mode: "onTouched",
      defaultValues: DEFAULT_VALUES,
    });

  const tipo = useWatch({ control, name: "tipo", defaultValue: "PERSONA" });
  const telefonoActual = useWatch({ control, name: "telefono", defaultValue: "" });
  const esEmpresa = tipo === "EMPRESA";
  const telefonoDigitos = normalizarTelefono(telefonoActual);
  const telefonoDuplicado =
    telefonoDigitos.length >= 7 &&
    (clientesData?.items ?? []).some((c) => normalizarTelefono(c.telefono) === telefonoDigitos);

  async function onSubmit(values: CrearClienteInput) {
    try {
      await crearCliente.mutateAsync(values);
      toast.success("Cliente creado correctamente");
      router.push("/clientes");
    } catch (error) {
      if (error instanceof ApiError) {
        for (const detail of error.details ?? []) {
          if (detail.path) {
            setError(detail.path as FieldPath<CrearClienteInput>, { message: detail.message });
          }
        }
        toast.error(error.message);
        return;
      }
      toast.error("No pudimos guardar el cliente. Revisa tu conexión e intenta de nuevo.");
    }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Datos del cliente</CardTitle>
          <CardDescription>Información básica de identificación y contacto.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-1.5">
            <Label id="cliente-tipo-label">Tipo de cliente</Label>
            <div role="group" aria-labelledby="cliente-tipo-label" className="inline-flex w-full rounded-xl border border-border bg-surface-subtle p-1 sm:w-auto">
              {TIPOS_CLIENTE.map((opcion) => {
                const activo = tipo === opcion;
                const Icon = opcion === "EMPRESA" ? Building2 : User;
                return (
                  <button
                    key={opcion}
                    type="button"
                    aria-pressed={activo}
                    onClick={() => setValue("tipo", opcion, { shouldValidate: true, shouldDirty: true })}
                    className={cn(
                      "inline-flex flex-1 cursor-pointer items-center justify-center gap-2 rounded-lg px-4 py-2 text-sm font-medium sm:flex-initial",
                      "transition-[background-color,color,box-shadow] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)]",
                      "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                      activo ? "bg-card text-foreground shadow-xs" : "text-muted-foreground hover:text-foreground",
                    )}
                  >
                    <Icon className={cn("h-4 w-4", activo ? "text-primary" : "text-muted-foreground")} />
                    <span>{opcion === "PERSONA" ? "Persona" : "Empresa"}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <CampoInput id="cliente-nombre" label={esEmpresa ? "Nombre comercial" : "Nombre"} placeholder={esEmpresa ? "Ej. Restaurante La Fogata" : "Ej. Camila"} error={errors.nombre?.message} {...register("nombre")} />
            {esEmpresa ? (
              <CampoInput key="razonSocial" id="cliente-razon-social" label="Razón social" placeholder="Ej. Inversiones La Fogata S.A.S." error={errors.razonSocial?.message} {...register("razonSocial")} />
            ) : (
              <CampoInput key="apellido" id="cliente-apellido" label="Apellido" placeholder="Ej. Salazar Vélez" error={errors.apellido?.message} {...register("apellido")} />
            )}
            <CampoInput id="cliente-documento" label="Cédula o NIT (opcional)" placeholder={esEmpresa ? "Ej. 901458210-3" : "Ej. 1037612480"} error={errors.documento?.message} {...register("documento")} />
            <CampoInput id="cliente-correo" type="email" inputMode="email" autoComplete="email" label="Correo electrónico (opcional)" placeholder="Ej. contacto@empresa.co" error={errors.correo?.message} {...register("correo")} />
            <div className="space-y-2 sm:col-span-2">
              <CampoInput id="cliente-telefono" type="tel" inputMode="tel" autoComplete="tel" label="Teléfono o WhatsApp" hint="Acepta espacios o guiones; se guardan solo los dígitos." placeholder="Ej. 300 514 8899" error={errors.telefono?.message} {...register("telefono")} />
              {telefonoDuplicado ? (
                <div role="status" className="flex items-start gap-2 rounded-xl border border-warning/35 bg-warning-soft/70 px-3 py-2 text-xs text-foreground">
                  <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-warning" />
                  <span>Ya existe un cliente registrado con este teléfono. Puedes continuar si se trata de otro registro.</span>
                </div>
              ) : null}
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Sede principal</CardTitle>
          <CardDescription>Dirección y contacto del lugar donde se prestará el servicio.</CardDescription>
        </CardHeader>
        <CardContent className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <CampoInput id="sede-nombre" label="Nombre de la sede" placeholder="Ej. Sede principal" error={errors.sedeInicial?.nombre?.message} {...register("sedeInicial.nombre")} />
          <Campo id="sede-tipo-lugar" label="Tipo de lugar" error={errors.sedeInicial?.tipoLugar?.message}>
            <Select id="sede-tipo-lugar" aria-invalid={Boolean(errors.sedeInicial?.tipoLugar)} aria-describedby={describedBy("sede-tipo-lugar", Boolean(errors.sedeInicial?.tipoLugar))} {...register("sedeInicial.tipoLugar")}>
              {TIPOS_LUGAR.map((lugar) => <option key={lugar} value={lugar}>{lugar}</option>)}
            </Select>
          </Campo>
          {SEDE_FIELDS.map((field) => (
            <CampoInput
              key={field.name}
              id={field.id}
              type={field.type}
              inputMode={field.type === "tel" ? "tel" : undefined}
              label={field.label}
              placeholder={field.placeholder}
              containerClassName={field.fullWidth ? "sm:col-span-2" : undefined}
              error={errors.sedeInicial?.[field.name]?.message}
              {...register(`sedeInicial.${field.name}`)}
            />
          ))}
          <Campo id="sede-notas" label="Indicaciones de acceso (horarios, portería, mascotas)" error={errors.sedeInicial?.notas?.message} className="sm:col-span-2">
            <Textarea id="sede-notas" rows={3} placeholder="Ej. Anunciarse en portería, hay mascotas en casa." aria-invalid={Boolean(errors.sedeInicial?.notas)} aria-describedby={describedBy("sede-notas", Boolean(errors.sedeInicial?.notas))} {...register("sedeInicial.notas")} />
          </Campo>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Consentimiento y notas</CardTitle>
          <CardDescription>Autorización de contacto y observaciones internas del equipo.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-1.5">
            <div className="flex items-start gap-3 rounded-xl border border-border bg-surface-subtle/50 p-3.5">
              <input id="cliente-acepta-contacto" type="checkbox" aria-invalid={Boolean(errors.aceptaContacto)} aria-describedby={describedBy("cliente-acepta-contacto", Boolean(errors.aceptaContacto))} className="mt-0.5 h-4 w-4 shrink-0 cursor-pointer rounded border-input accent-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2" {...register("aceptaContacto")} />
              <Label htmlFor="cliente-acepta-contacto" className="cursor-pointer text-sm leading-relaxed font-normal text-foreground">
                Autoriza contacto por WhatsApp o teléfono para recordatorios de refuerzo y programa de referidos (Ley 1581).
              </Label>
            </div>
            {errors.aceptaContacto ? <p id="cliente-acepta-contacto-error" role="alert" className="text-xs text-destructive">{errors.aceptaContacto.message}</p> : null}
          </div>
          <Campo id="cliente-notas" label="Observaciones internas del cliente" error={errors.notas?.message}>
            <Textarea id="cliente-notas" rows={3} placeholder="Preferencias de horario, restricciones de productos o comentarios generales." aria-invalid={Boolean(errors.notas)} aria-describedby={describedBy("cliente-notas", Boolean(errors.notas))} {...register("notas")} />
          </Campo>
        </CardContent>
      </Card>

      <div className="flex flex-col-reverse gap-3 sm:flex-row sm:items-center sm:justify-end">
        <Link href="/clientes" className={cn(buttonVariants({ variant: "outline" }), "w-full sm:w-auto")}>Cancelar</Link>
        <Button type="submit" disabled={crearCliente.isPending} className="w-full sm:w-auto">
          {crearCliente.isPending ? "Guardando..." : "Crear cliente"}
        </Button>
      </div>
    </form>
  );
}

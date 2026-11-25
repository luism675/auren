"use client";

import type { ReactNode } from "react";
import { Controller, useForm, type Control, type FieldPath } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { servicioFormSchema, type ServicioDto, type ServicioFormInput } from "../../contracts";
import { useActualizarServicio, useCrearServicio } from "../hooks/use-servicios";
import { ApiError } from "@/shared/presentation/api-client";
import { Button } from "@/shared/presentation/ui/button";
import { Dialog } from "@/shared/presentation/ui/dialog";
import { Input } from "@/shared/presentation/ui/input";
import { Label } from "@/shared/presentation/ui/label";
import { Textarea } from "@/shared/presentation/ui/textarea";
import { toast } from "@/shared/presentation/ui/toast";

const CAMPOS_FORM = new Set([
  "nombre",
  "descripcion",
  "precioMinM2",
  "precioMaxM2",
  "frecuenciaRefuerzoDias",
  "requiereCertificado",
]);

function parseNumeroOpcional(raw: string): number | null {
  const limpio = raw.trim();
  if (!limpio) return null;
  const numero = Number(limpio);
  return Number.isFinite(numero) ? numero : null;
}

function describedBy(id: string, hasError: boolean, hasHint = false): string | undefined {
  if (!hasError && !hasHint) return undefined;
  return [hasHint ? `${id}-hint` : "", hasError ? `${id}-error` : ""].filter(Boolean).join(" ");
}

function Campo({ id, label, hint, error, children }: { id: string; label: string; hint?: string; error?: string; children: ReactNode }) {
  return (
    <div className="space-y-1.5">
      <Label htmlFor={id}>{label}</Label>
      {children}
      {hint ? <p id={`${id}-hint`} className="text-xs text-muted-foreground">{hint}</p> : null}
      {error ? <p id={`${id}-error`} role="alert" className="text-xs text-destructive">{error}</p> : null}
    </div>
  );
}

function CampoNumeroOpcional({
  id, name, label, hint, placeholder, min, step, error, control,
}: {
  id: string;
  name: "precioMinM2" | "precioMaxM2" | "frecuenciaRefuerzoDias";
  label: string;
  hint?: string;
  placeholder: string;
  min: number;
  step: number;
  error?: string;
  control: Control<ServicioFormInput>;
}) {
  return (
    <Campo id={id} label={label} hint={hint} error={error}>
      <Controller
        name={name}
        control={control}
        render={({ field }) => (
          <Input
            id={id} type="number" min={min} step={step} inputMode="numeric" placeholder={placeholder} className="tabular-nums"
            aria-invalid={Boolean(error)} aria-describedby={describedBy(id, Boolean(error), Boolean(hint))}
            name={field.name} ref={field.ref} onBlur={field.onBlur}
            value={field.value === null || field.value === undefined ? "" : String(field.value)}
            onChange={(event) => field.onChange(parseNumeroOpcional(event.target.value))}
          />
        )}
      />
    </Campo>
  );
}

function FormularioServicio({ servicio, onClose }: { servicio: ServicioDto | null; onClose: () => void }) {
  const crearServicio = useCrearServicio();
  const actualizarServicio = useActualizarServicio();
  const isEditing = servicio !== null;
  const isPending = crearServicio.isPending || actualizarServicio.isPending;

  const { register, control, handleSubmit, setError, formState: { errors } } = useForm<ServicioFormInput>({
    resolver: zodResolver(servicioFormSchema),
    mode: "onTouched",
    defaultValues: {
      nombre: servicio?.nombre ?? "",
      descripcion: servicio?.descripcion ?? "",
      precioMinM2: servicio?.precioMinM2 ?? null,
      precioMaxM2: servicio?.precioMaxM2 ?? null,
      frecuenciaRefuerzoDias: servicio?.frecuenciaRefuerzoDias ?? null,
      requiereCertificado: servicio?.requiereCertificado ?? true,
    },
  });

  async function onSubmit(values: ServicioFormInput) {
    try {
      if (servicio) {
        await actualizarServicio.mutateAsync({ id: servicio.id, input: values });
        toast.success("Servicio actualizado correctamente");
      } else {
        await crearServicio.mutateAsync(values);
        toast.success("Servicio creado correctamente");
      }
      onClose();
    } catch (error) {
      if (error instanceof ApiError) {
        for (const detail of error.details ?? []) {
          if (detail.path && CAMPOS_FORM.has(detail.path)) {
            setError(detail.path as FieldPath<ServicioFormInput>, { message: detail.message });
          }
        }
        toast.error(error.message);
        return;
      }
      toast.error("No pudimos guardar el servicio. Revisa tu conexión e intenta de nuevo.");
    }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
      <Campo id="servicio-nombre" label="Nombre del servicio" error={errors.nombre?.message}>
        <Input
          id="servicio-nombre" placeholder="Ej. Fumigación general residencial"
          aria-invalid={Boolean(errors.nombre)} aria-describedby={describedBy("servicio-nombre", Boolean(errors.nombre))}
          {...register("nombre")}
        />
      </Campo>

      <Campo id="servicio-descripcion" label="Descripción" error={errors.descripcion?.message}>
        <Textarea
          id="servicio-descripcion" rows={3} placeholder="Alcance del tratamiento, plagas objetivo o indicaciones previas..."
          aria-invalid={Boolean(errors.descripcion)} aria-describedby={describedBy("servicio-descripcion", Boolean(errors.descripcion))}
          {...register("descripcion")}
        />
      </Campo>

      <div className="space-y-1.5">
        <div className="grid gap-4 sm:grid-cols-2">
          <CampoNumeroOpcional
            id="servicio-precio-min-m2" name="precioMinM2" label="Mínimo por m² (COP)"
            placeholder="Ej. 1.500" min={0} step={100} error={errors.precioMinM2?.message} control={control}
          />
          <CampoNumeroOpcional
            id="servicio-precio-max-m2" name="precioMaxM2" label="Máximo por m² (COP)"
            placeholder="Ej. 2.800" min={0} step={100} error={errors.precioMaxM2?.message} control={control}
          />
        </div>
        <p className="text-xs text-muted-foreground">
          Rangos de referencia para cotizar según el área; déjalos vacíos si se cotiza caso a caso.
        </p>
      </div>

      <CampoNumeroOpcional
        id="servicio-frecuencia" name="frecuenciaRefuerzoDias" label="Frecuencia de refuerzo (días)"
        hint="Opcional. Días sugeridos para próximo control." placeholder="Sin frecuencia"
        min={1} step={1} error={errors.frecuenciaRefuerzoDias?.message} control={control}
      />

      <div className="space-y-1.5">
        <div className="flex items-start gap-3 rounded-xl border border-border bg-surface-subtle/50 p-3.5">
          <input
            id="servicio-certificado" type="checkbox" aria-invalid={Boolean(errors.requiereCertificado)}
            className="mt-0.5 h-4 w-4 shrink-0 cursor-pointer rounded border-input accent-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
            {...register("requiereCertificado")}
          />
          <div className="space-y-0.5">
            <Label htmlFor="servicio-certificado" className="cursor-pointer font-medium">Requiere certificado sanitario</Label>
            <p className="text-xs text-muted-foreground">Habilita la emisión del certificado al finalizar la orden de servicio.</p>
          </div>
        </div>
        {errors.requiereCertificado ? <p role="alert" className="text-xs text-destructive">{errors.requiereCertificado.message}</p> : null}
      </div>

      <div className="flex flex-col-reverse gap-2.5 border-t border-border pt-4 sm:flex-row sm:justify-end">
        <Button type="button" variant="outline" onClick={onClose} disabled={isPending}>Cancelar</Button>
        <Button type="submit" disabled={isPending}>
          {isPending ? "Guardando..." : isEditing ? "Guardar cambios" : "Crear servicio"}
        </Button>
      </div>
    </form>
  );
}

export function ModalServicioForm({ open, servicio, onClose }: { open: boolean; servicio: ServicioDto | null; onClose: () => void }) {
  return (
    <Dialog
      open={open} onClose={onClose} title={servicio ? "Editar servicio" : "Crear servicio"}
      description={servicio ? "Actualiza la tarifa por m², frecuencia de refuerzo o condiciones del servicio." : "Registra un nuevo servicio en el catálogo operativo."}
    >
      <FormularioServicio key={servicio?.id ?? "new"} servicio={servicio} onClose={onClose} />
    </Dialog>
  );
}

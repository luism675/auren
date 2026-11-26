"use client";

import type { ReactNode } from "react";
import {
  Controller,
  type Control,
  type FieldErrors,
  type FieldPath,
  type UseFormRegister,
  type UseFormSetError,
} from "react-hook-form";
import type { ServicioDto, ServicioFormInput } from "../../contracts";
import { ApiError } from "@/shared/presentation/api-client";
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

export function valoresServicioDefault(servicio?: ServicioDto | null): ServicioFormInput {
  return {
    nombre: servicio?.nombre ?? "",
    descripcion: servicio?.descripcion ?? "",
    precioMinM2: servicio?.precioMinM2 ?? null,
    precioMaxM2: servicio?.precioMaxM2 ?? null,
    frecuenciaRefuerzoDias: servicio?.frecuenciaRefuerzoDias ?? null,
    requiereCertificado: servicio?.requiereCertificado ?? true,
  };
}

export function manejarErrorApiServicio(
  error: unknown,
  setError: UseFormSetError<ServicioFormInput>,
) {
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

function Campo({
  id,
  label,
  hint,
  error,
  children,
}: {
  id: string;
  label: string;
  hint?: string;
  error?: string;
  children: ReactNode;
}) {
  return (
    <div className="flex flex-col gap-1.5">
      <Label htmlFor={id}>{label}</Label>
      {children}
      {hint ? (
        <p id={`${id}-hint`} className="text-xs text-muted-foreground">
          {hint}
        </p>
      ) : null}
      {error ? (
        <p id={`${id}-error`} role="alert" className="text-xs text-destructive">
          {error}
        </p>
      ) : null}
    </div>
  );
}

function CampoNumeroOpcional({
  id,
  name,
  label,
  hint,
  placeholder,
  min,
  step,
  error,
  control,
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
            id={id}
            type="number"
            min={min}
            step={step}
            inputMode="numeric"
            placeholder={placeholder}
            className="text-base tabular-nums sm:text-sm"
            aria-invalid={Boolean(error)}
            aria-describedby={describedBy(id, Boolean(error), Boolean(hint))}
            name={field.name}
            ref={field.ref}
            onBlur={field.onBlur}
            value={field.value === null || field.value === undefined ? "" : String(field.value)}
            onChange={(event) => field.onChange(parseNumeroOpcional(event.target.value))}
          />
        )}
      />
    </Campo>
  );
}

export function CamposFormularioServicio({
  idPrefijo,
  register,
  control,
  errors,
}: {
  idPrefijo: string;
  register: UseFormRegister<ServicioFormInput>;
  control: Control<ServicioFormInput>;
  errors: FieldErrors<ServicioFormInput>;
}) {
  const nombreId = `${idPrefijo}-nombre`;
  const descripcionId = `${idPrefijo}-descripcion`;
  const minId = `${idPrefijo}-precio-min-m2`;
  const maxId = `${idPrefijo}-precio-max-m2`;
  const frecuenciaId = `${idPrefijo}-frecuencia`;
  const certificadoId = `${idPrefijo}-certificado`;

  return (
    <div className="flex flex-col gap-4">
      <Campo id={nombreId} label="Nombre del servicio" error={errors.nombre?.message}>
        <Input
          id={nombreId}
          placeholder="Ej. Fumigación general residencial"
          className="text-base sm:text-sm"
          aria-invalid={Boolean(errors.nombre)}
          aria-describedby={describedBy(nombreId, Boolean(errors.nombre))}
          {...register("nombre")}
        />
      </Campo>

      <Campo id={descripcionId} label="Descripción" error={errors.descripcion?.message}>
        <Textarea
          id={descripcionId}
          rows={3}
          placeholder="Alcance del tratamiento, plagas objetivo o indicaciones previas..."
          className="text-base sm:text-sm"
          aria-invalid={Boolean(errors.descripcion)}
          aria-describedby={describedBy(descripcionId, Boolean(errors.descripcion))}
          {...register("descripcion")}
        />
      </Campo>

      <div className="flex flex-col gap-1.5">
        <div className="grid gap-4 sm:grid-cols-2">
          <CampoNumeroOpcional
            id={minId}
            name="precioMinM2"
            label="Mínimo por m² (COP)"
            placeholder="Ej. 1.500"
            min={0}
            step={100}
            error={errors.precioMinM2?.message}
            control={control}
          />
          <CampoNumeroOpcional
            id={maxId}
            name="precioMaxM2"
            label="Máximo por m² (COP)"
            placeholder="Ej. 2.800"
            min={0}
            step={100}
            error={errors.precioMaxM2?.message}
            control={control}
          />
        </div>
        <p className="text-xs text-muted-foreground">
          Rangos de referencia para cotizar según el área; déjalos vacíos si se cotiza caso a caso.
        </p>
      </div>

      <CampoNumeroOpcional
        id={frecuenciaId}
        name="frecuenciaRefuerzoDias"
        label="Frecuencia de refuerzo (días)"
        hint="Opcional. Días sugeridos para próximo control."
        placeholder="Sin frecuencia"
        min={1}
        step={1}
        error={errors.frecuenciaRefuerzoDias?.message}
        control={control}
      />

      <div className="flex flex-col gap-1.5">
        <label
          htmlFor={certificadoId}
          className="flex cursor-pointer items-start gap-3 rounded-xl border border-border bg-surface-subtle/50 p-3.5 transition-[background-color,transform] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] select-none active:scale-[0.99] [@media(hover:hover)_and_(pointer:fine)]:hover:bg-surface-subtle/80"
        >
          <input
            id={certificadoId}
            type="checkbox"
            aria-invalid={Boolean(errors.requiereCertificado)}
            className="mt-0.5 size-4 shrink-0 cursor-pointer rounded border-input accent-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
            {...register("requiereCertificado")}
          />
          <span className="flex flex-col gap-0.5">
            <span className="text-sm font-medium text-foreground">
              Requiere certificado sanitario
            </span>
            <span className="text-xs text-muted-foreground">
              Habilita la emisión del certificado al finalizar la orden de servicio.
            </span>
          </span>
        </label>
        {errors.requiereCertificado ? (
          <p role="alert" className="text-xs text-destructive">
            {errors.requiereCertificado.message}
          </p>
        ) : null}
      </div>
    </div>
  );
}

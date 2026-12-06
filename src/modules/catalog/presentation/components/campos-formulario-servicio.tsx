"use client";

import {
  Controller,
  type Control,
  type FieldErrors,
  type UseFormRegister,
} from "react-hook-form";
import type { ServicioFormInput } from "../../contracts";
import { Input } from "@/shared/presentation/ui/input";
import { Textarea } from "@/shared/presentation/ui/textarea";
import {
  buildFieldDescribedBy,
  Field,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "./ui-campos-servicios";

function parseNumeroOpcional(raw: string): number | null {
  const limpio = raw.trim();
  if (!limpio) return null;
  const numero = Number(limpio);
  return Number.isFinite(numero) ? numero : null;
}

function CampoNumeroOpcional({
  id,
  name,
  label,
  hint,
  placeholder,
  min,
  step,
  disabled,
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
  disabled?: boolean;
  error?: string;
  control: Control<ServicioFormInput>;
}) {
  return (
    <Field id={id} invalid={Boolean(error)} disabled={Boolean(disabled)}>
      <FieldLabel>{label}</FieldLabel>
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
            disabled={disabled}
            className="text-base tabular-nums sm:text-sm"
            aria-invalid={Boolean(error)}
            aria-describedby={buildFieldDescribedBy(id, Boolean(error), Boolean(hint))}
            name={field.name}
            ref={field.ref}
            onBlur={field.onBlur}
            value={field.value === null || field.value === undefined ? "" : String(field.value)}
            onChange={(event) => field.onChange(parseNumeroOpcional(event.target.value))}
          />
        )}
      />
      {hint ? <FieldDescription>{hint}</FieldDescription> : null}
      <FieldError>{error}</FieldError>
    </Field>
  );
}

export function CamposFormularioServicio({
  idPrefijo,
  register,
  control,
  errors,
  disabled = false,
}: {
  idPrefijo: string;
  register: UseFormRegister<ServicioFormInput>;
  control: Control<ServicioFormInput>;
  errors: FieldErrors<ServicioFormInput>;
  disabled?: boolean;
}) {
  const nombreId = `${idPrefijo}-nombre`;
  const descripcionId = `${idPrefijo}-descripcion`;
  const minId = `${idPrefijo}-precio-min-m2`;
  const maxId = `${idPrefijo}-precio-max-m2`;
  const frecuenciaId = `${idPrefijo}-frecuencia`;

  return (
    <FieldGroup>
      <Field id={nombreId} invalid={Boolean(errors.nombre)} disabled={disabled}>
        <FieldLabel>Nombre del servicio</FieldLabel>
        <Input
          id={nombreId}
          placeholder="Ej. Fumigación general residencial"
          disabled={disabled}
          className="text-base sm:text-sm"
          aria-invalid={Boolean(errors.nombre)}
          aria-describedby={buildFieldDescribedBy(nombreId, Boolean(errors.nombre))}
          {...register("nombre")}
        />
        <FieldError>{errors.nombre?.message}</FieldError>
      </Field>

      <Field id={descripcionId} invalid={Boolean(errors.descripcion)} disabled={disabled}>
        <FieldLabel>Descripción</FieldLabel>
        <Textarea
          id={descripcionId}
          rows={3}
          placeholder="Alcance del tratamiento, plagas objetivo o indicaciones previas..."
          disabled={disabled}
          className="text-base sm:text-sm"
          aria-invalid={Boolean(errors.descripcion)}
          aria-describedby={buildFieldDescribedBy(descripcionId, Boolean(errors.descripcion))}
          {...register("descripcion")}
        />
        <FieldError>{errors.descripcion?.message}</FieldError>
      </Field>

      <div className="flex flex-col gap-1.5">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <CampoNumeroOpcional
            id={minId}
            name="precioMinM2"
            label="Mínimo por m² (COP)"
            placeholder="Ej. 1.500"
            min={0}
            step={100}
            disabled={disabled}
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
            disabled={disabled}
            error={errors.precioMaxM2?.message}
            control={control}
          />
        </div>
        <FieldDescription>
          Rangos de referencia para cotizar según el área; déjalos vacíos si se cotiza caso a caso.
        </FieldDescription>
      </div>

      <CampoNumeroOpcional
        id={frecuenciaId}
        name="frecuenciaRefuerzoDias"
        label="Frecuencia de refuerzo (días)"
        hint="Opcional. Días sugeridos para próximo control."
        placeholder="Sin frecuencia"
        min={1}
        step={1}
        disabled={disabled}
        error={errors.frecuenciaRefuerzoDias?.message}
        control={control}
      />
    </FieldGroup>
  );
}

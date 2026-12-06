"use client";

import { Input } from "@/shared/presentation/ui/input";
import { useConfiguracionForm } from "./configuracion-provider";
import {
  Field,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLegend,
  FieldSet,
  FieldLabel,
} from "./ui-primitivos";

function describedBy(id: string, hasError: boolean, hasHint: boolean): string | undefined {
  if (!hasError && !hasHint) return undefined;
  return [hasHint ? `${id}-hint` : "", hasError ? `${id}-error` : ""]
    .filter(Boolean)
    .join(" ");
}

export function SeccionEmpresa() {
  const {
    state: { errors },
    meta: { baseId, register },
  } = useConfiguracionForm();

  const nombreId = `${baseId}-nombre`;
  const nitId = `${baseId}-nit`;
  const telefonoId = `${baseId}-telefono`;
  const correoId = `${baseId}-correo`;
  const direccionId = `${baseId}-direccion`;

  return (
    <FieldSet>
      <FieldLegend className="sr-only">Datos legales y de contacto</FieldLegend>
      <FieldGroup className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Field id={nombreId} invalid={Boolean(errors.nombre)} className="sm:col-span-2">
          <FieldLabel>Nombre o razón social</FieldLabel>
          <Input
            id={nombreId}
            type="text"
            dir="auto"
            placeholder="Ej. Auren Control de Plagas S.A.S."
            aria-invalid={Boolean(errors.nombre)}
            aria-describedby={describedBy(nombreId, Boolean(errors.nombre), false)}
            className="text-base sm:text-sm"
            {...register("nombre")}
          />
          <FieldError>{errors.nombre?.message}</FieldError>
        </Field>

        <Field id={nitId} invalid={Boolean(errors.nit)}>
          <FieldLabel>NIT</FieldLabel>
          <Input
            id={nitId}
            type="text"
            placeholder="Ej. 901.482.910-4"
            aria-invalid={Boolean(errors.nit)}
            aria-describedby={describedBy(nitId, Boolean(errors.nit), false)}
            className="text-base tabular-nums sm:text-sm"
            {...register("nit")}
          />
          <FieldError>{errors.nit?.message}</FieldError>
        </Field>

        <Field id={telefonoId} invalid={Boolean(errors.telefono)}>
          <FieldLabel>Teléfono de contacto</FieldLabel>
          <Input
            id={telefonoId}
            type="tel"
            inputMode="tel"
            placeholder="Ej. 300 514 8899"
            aria-invalid={Boolean(errors.telefono)}
            aria-describedby={describedBy(telefonoId, Boolean(errors.telefono), true)}
            className="text-base tabular-nums sm:text-sm"
            {...register("telefono")}
          />
          <FieldDescription>Se guarda en dígitos para enlaces de WhatsApp.</FieldDescription>
          <FieldError>{errors.telefono?.message}</FieldError>
        </Field>

        <Field id={correoId} invalid={Boolean(errors.correo)}>
          <FieldLabel>Correo corporativo</FieldLabel>
          <Input
            id={correoId}
            type="email"
            inputMode="email"
            placeholder="Ej. contacto@aurencontrol.co"
            aria-invalid={Boolean(errors.correo)}
            aria-describedby={describedBy(correoId, Boolean(errors.correo), false)}
            className="text-base sm:text-sm"
            {...register("correo")}
          />
          <FieldError>{errors.correo?.message}</FieldError>
        </Field>

        <Field id={direccionId} invalid={Boolean(errors.direccion)}>
          <FieldLabel>Dirección principal</FieldLabel>
          <Input
            id={direccionId}
            type="text"
            dir="auto"
            placeholder="Ej. Carrera 43A # 14-109, Medellín"
            aria-invalid={Boolean(errors.direccion)}
            aria-describedby={describedBy(direccionId, Boolean(errors.direccion), false)}
            className="text-base sm:text-sm"
            {...register("direccion")}
          />
          <FieldError>{errors.direccion?.message}</FieldError>
        </Field>
      </FieldGroup>
    </FieldSet>
  );
}

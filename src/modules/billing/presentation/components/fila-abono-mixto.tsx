"use client";

import { Trash2 } from "lucide-react";
import {
  Controller,
  type Control,
  type FieldErrors,
  type UseFormRegister,
} from "react-hook-form";
import { METODOS_PAGO, type RegistrarPagoInput } from "../../contracts";
import { Input } from "@/shared/presentation/ui/input";
import { Select } from "@/shared/presentation/ui/select";
import { etiquetaMetodoPago } from "./badge-estado-cobro";
import { Field, FieldError, FieldLabel } from "./ui-campos-contabilidad";
import { ActionButton } from "./ui-primitivos-contabilidad";

export function FilaAbonoMixto({
  idx,
  formId,
  pending,
  puedeEliminar,
  control,
  register,
  errors,
  onEliminar,
}: {
  idx: number;
  formId: string;
  pending: boolean;
  puedeEliminar: boolean;
  control: Control<RegistrarPagoInput>;
  register: UseFormRegister<RegistrarPagoInput>;
  errors: FieldErrors<RegistrarPagoInput>;
  onEliminar: () => void;
}) {
  const errorLinea = errors.abonos?.[idx];

  return (
    <div className="flex flex-col gap-3 rounded-lg border border-border bg-muted/20 p-3">
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs font-medium text-muted-foreground">Pago #{idx + 1}</span>
        {puedeEliminar ? (
          <ActionButton
            type="button"
            variant="ghost"
            size="icon"
            disabled={pending}
            onClick={onEliminar}
            aria-label={`Quitar pago ${idx + 1}`}
          >
            <Trash2 className="h-4 w-4 text-destructive" aria-hidden="true" />
          </ActionButton>
        ) : null}
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <Field
          id={`${formId}-metodo-${idx}`}
          invalid={Boolean(errorLinea?.metodo)}
          disabled={pending}
        >
          <FieldLabel>Método de pago</FieldLabel>
          <Select
            id={`${formId}-metodo-${idx}`}
            disabled={pending}
            {...register(`abonos.${idx}.metodo`)}
          >
            {METODOS_PAGO.map((m) => (
              <option key={m} value={m}>
                {etiquetaMetodoPago(m)}
              </option>
            ))}
          </Select>
          <FieldError>{errorLinea?.metodo?.message}</FieldError>
        </Field>

        <Field
          id={`${formId}-monto-${idx}`}
          invalid={Boolean(errorLinea?.monto)}
          disabled={pending}
        >
          <FieldLabel>Monto (COP)</FieldLabel>
          <Controller
            name={`abonos.${idx}.monto`}
            control={control}
            render={({ field }) => (
              <Input
                id={`${formId}-monto-${idx}`}
                type="number"
                min={1}
                step={1000}
                inputMode="numeric"
                disabled={pending}
                className="text-base tabular-nums sm:text-sm"
                name={field.name}
                ref={field.ref}
                onBlur={field.onBlur}
                value={field.value === undefined ? "" : String(field.value)}
                onChange={(event) => {
                  const raw = event.target.value.trim();
                  field.onChange(raw === "" ? undefined : Number(raw));
                }}
              />
            )}
          />
          <FieldError>{errorLinea?.monto?.message}</FieldError>
        </Field>
      </div>

      <Field
        id={`${formId}-ref-${idx}`}
        invalid={Boolean(errorLinea?.referencia)}
        disabled={pending}
      >
        <FieldLabel>Referencia (opcional)</FieldLabel>
        <Input
          id={`${formId}-ref-${idx}`}
          placeholder="Ej. TRF-908412"
          disabled={pending}
          className="text-base sm:text-sm"
          {...register(`abonos.${idx}.referencia`)}
        />
        <FieldError>{errorLinea?.referencia?.message}</FieldError>
      </Field>
    </div>
  );
}

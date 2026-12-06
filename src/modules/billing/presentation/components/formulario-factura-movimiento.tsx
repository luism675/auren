"use client";

import { useId } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import {
  actualizarFacturaSchema,
  type ActualizarFacturaInput,
  type MovimientoCajaDto,
} from "../../contracts";
import { useActualizarFactura } from "../hooks/use-cobros";
import { mapearErrorApiCobros } from "../lib/formato-contabilidad";
import { Input } from "@/shared/presentation/ui/input";
import { toast } from "@/shared/presentation/ui/toast";
import {
  buildFieldDescribedBy,
  Field,
  FieldDescription,
  FieldError,
  FieldLabel,
} from "./ui-campos-contabilidad";
import { ActionButton, Spinner } from "./ui-primitivos-contabilidad";

const CAMPOS_FACTURA = new Set(["numeroFactura"]);

export function FormularioFacturaMovimiento({
  movimiento,
  onPendingChange,
}: {
  movimiento: MovimientoCajaDto;
  onPendingChange?: (pending: boolean) => void;
}) {
  const inputId = useId();
  const actualizarFactura = useActualizarFactura();
  const pending = actualizarFactura.isPending;

  const {
    register,
    handleSubmit,
    setError,
    reset,
    formState: { errors },
  } = useForm<ActualizarFacturaInput>({
    resolver: zodResolver(actualizarFacturaSchema),
    mode: "onTouched",
    defaultValues: { numeroFactura: movimiento.numeroFactura ?? "" },
  });

  async function onSubmit(values: ActualizarFacturaInput) {
    onPendingChange?.(true);
    try {
      const actualizado = await actualizarFactura.mutateAsync({
        id: movimiento.cobroId ?? movimiento.id,
        input: values,
      });
      reset({ numeroFactura: actualizado.numeroFactura ?? "" });
      toast.success("Número de factura guardado");
    } catch (error) {
      mapearErrorApiCobros(
        error,
        CAMPOS_FACTURA,
        setError,
        "No pudimos guardar la factura. Revisa tu conexión e intenta de nuevo.",
      );
    } finally {
      onPendingChange?.(false);
    }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="flex flex-col gap-3">
      <Field id={inputId} invalid={Boolean(errors.numeroFactura)} disabled={pending}>
        <FieldLabel>Número de factura</FieldLabel>
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
          <Input
            id={inputId}
            placeholder="Ej. FE-4825"
            disabled={pending}
            className="font-mono text-base sm:text-sm"
            aria-invalid={Boolean(errors.numeroFactura)}
            aria-describedby={buildFieldDescribedBy(
              inputId,
              Boolean(errors.numeroFactura),
              movimiento.estadoCaja === "PAGADO",
            )}
            {...register("numeroFactura")}
          />
          <ActionButton
            type="submit"
            variant="outline"
            disabled={pending}
            className="w-full shrink-0 sm:w-auto"
          >
            {pending ? <Spinner data-icon="inline-start" /> : null}
            <span>{pending ? "Guardando..." : "Guardar factura"}</span>
          </ActionButton>
        </div>
        {movimiento.estadoCaja === "PAGADO" ? (
          <FieldDescription>
            El valor y el método de un cobro en caja no se modifican; aquí solo actualizas su factura.
          </FieldDescription>
        ) : null}
        <FieldError>{errors.numeroFactura?.message}</FieldError>
      </Field>
    </form>
  );
}

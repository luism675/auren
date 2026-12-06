"use client";

import { useId } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { Plus } from "lucide-react";
import { useFieldArray, useForm, useWatch } from "react-hook-form";
import {
  registrarPagoSchema,
  type MovimientoCajaDto,
  type RegistrarPagoInput,
} from "../../contracts";
import { useRegistrarPago } from "../hooks/use-cobros";
import { mapearErrorApiCobros } from "../lib/formato-contabilidad";
import { formatCop } from "@/shared/presentation/format";
import { Input } from "@/shared/presentation/ui/input";
import { toast } from "@/shared/presentation/ui/toast";
import { FilaAbonoMixto } from "./fila-abono-mixto";
import { Sheet } from "./sheet-contabilidad";
import {
  buildFieldDescribedBy,
  Field,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "./ui-campos-contabilidad";
import { ActionButton, Separator, Spinner } from "./ui-primitivos-contabilidad";

const CAMPOS_PAGO = new Set(["monto", "metodo", "referencia", "numeroFactura", "pagadoEn"]);

export function FormularioRegistrarPago({
  movimiento,
  onCancelar,
  onSuccess,
  onPendingChange,
}: {
  movimiento: MovimientoCajaDto;
  onCancelar: () => void;
  onSuccess: () => void;
  onPendingChange?: (pending: boolean) => void;
}) {
  const formId = useId();
  const registrarPago = useRegistrarPago();
  const pending = registrarPago.isPending;

  const {
    register,
    control,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm<RegistrarPagoInput>({
    resolver: zodResolver(registrarPagoSchema),
    mode: "onTouched",
    defaultValues: {
      abonos: [
        {
          monto: movimiento.saldoPendiente,
          metodo: movimiento.metodo ?? "TRANSFERENCIA",
          referencia: "",
        },
      ],
      numeroFactura: movimiento.numeroFactura ?? "",
      pagadoEn: "",
    },
  });

  const { fields, append, remove } = useFieldArray({ control, name: "abonos" });
  const abonosActuales = useWatch({ control, name: "abonos" });
  const totalAbonado = (abonosActuales ?? []).reduce(
    (acc, item) => acc + (Number.isFinite(Number(item?.monto)) ? Number(item.monto) : 0),
    0,
  );
  const excedeSaldo = totalAbonado > movimiento.saldoPendiente;
  const saldoRestante = Math.max(0, movimiento.saldoPendiente - totalAbonado);

  function agregarLineaMixta() {
    const sugerido = Math.max(0, movimiento.saldoPendiente - totalAbonado);
    append({
      monto: sugerido > 0 ? sugerido : 0,
      metodo: "EFECTIVO",
      referencia: "",
    });
  }

  async function onSubmit(values: RegistrarPagoInput) {
    if (totalAbonado <= 0 || excedeSaldo) {
      toast.error("La suma de los pagos debe ser mayor a 0 y no superar el saldo pendiente");
      return;
    }

    onPendingChange?.(true);
    try {
      const res = await registrarPago.mutateAsync({
        id: movimiento.cobroId ?? movimiento.id,
        input: values,
      });
      toast.success(
        res.estadoCaja === "PARCIAL"
          ? "Abono parcial registrado en caja"
          : "Pago completo registrado en caja",
      );
      onSuccess();
    } catch (error) {
      mapearErrorApiCobros(
        error,
        CAMPOS_PAGO,
        setError,
        "No pudimos registrar el pago. Revisa tu conexión e intenta de nuevo.",
      );
    } finally {
      onPendingChange?.(false);
    }
  }

  return (
    <form
      onSubmit={(e) => {
        void handleSubmit(onSubmit)(e);
      }}
      noValidate
      className="flex min-h-0 flex-1 flex-col"
    >
      <Sheet.Body className="flex flex-col gap-5">
        <dl className="grid grid-cols-1 gap-x-6 gap-y-3 sm:grid-cols-2">
          <div className="flex min-w-0 flex-col gap-1">
            <dt className="text-xs font-medium text-muted-foreground">Saldo pendiente</dt>
            <dd className="text-xl font-semibold tracking-[-0.02em] text-foreground tabular-nums">
              {formatCop(movimiento.saldoPendiente)}
            </dd>
          </div>

          <div className="flex min-w-0 flex-col gap-1">
            <dt className="text-xs font-medium text-muted-foreground">Valor del servicio</dt>
            <dd className="text-sm font-semibold text-foreground tabular-nums">
              {formatCop(movimiento.valor)}
              {movimiento.valorPagado > 0 ? (
                <span className="block text-xs font-normal text-muted-foreground">
                  Abonado {formatCop(movimiento.valorPagado)}
                </span>
              ) : null}
            </dd>
          </div>
        </dl>

        <Separator />

        <div className="flex flex-col gap-3">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
              Desglose de pago ({fields.length > 1 ? "Mixto" : "Único"})
            </span>
            <ActionButton
              type="button"
              variant="outline"
              size="sm"
              onClick={agregarLineaMixta}
              disabled={pending}
            >
              <Plus data-icon="inline-start" aria-hidden="true" />
              <span>Agregar método</span>
            </ActionButton>
          </div>

          {fields.map((item, idx) => (
            <FilaAbonoMixto
              key={item.id}
              idx={idx}
              formId={formId}
              pending={pending}
              puedeEliminar={fields.length > 1}
              control={control}
              register={register}
              errors={errors}
              onEliminar={() => remove(idx)}
            />
          ))}

          <div
            className={`flex items-center justify-between rounded-md border px-3 py-2 text-xs tabular-nums ${
              excedeSaldo
                ? "border-destructive/50 bg-destructive/10 text-destructive"
                : "border-border bg-muted/30 text-foreground"
            }`}
          >
            <span>
              Total a registrar: <strong>{formatCop(totalAbonado)}</strong>
            </span>
            <span>
              {excedeSaldo
                ? "Supera el saldo pendiente"
                : saldoRestante > 0
                  ? `Saldo restante: ${formatCop(saldoRestante)}`
                  : "Liquida el total"}
            </span>
          </div>
        </div>

        <FieldGroup>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Field
              id={`${formId}-factura`}
              invalid={Boolean(errors.numeroFactura)}
              disabled={pending}
            >
              <FieldLabel>Número de factura (opcional)</FieldLabel>
              <Input
                id={`${formId}-factura`}
                placeholder="Ej. FE-4825"
                disabled={pending}
                className="font-mono text-base sm:text-sm"
                aria-invalid={Boolean(errors.numeroFactura)}
                aria-describedby={buildFieldDescribedBy(
                  `${formId}-factura`,
                  Boolean(errors.numeroFactura),
                )}
                {...register("numeroFactura")}
              />
              <FieldError>{errors.numeroFactura?.message}</FieldError>
            </Field>

            <Field
              id={`${formId}-fecha`}
              invalid={Boolean(errors.pagadoEn)}
              disabled={pending}
            >
              <FieldLabel>Fecha y hora de pago (opcional)</FieldLabel>
              <Input
                id={`${formId}-fecha`}
                type="datetime-local"
                disabled={pending}
                className="text-base sm:text-sm"
                aria-invalid={Boolean(errors.pagadoEn)}
                aria-describedby={buildFieldDescribedBy(
                  `${formId}-fecha`,
                  Boolean(errors.pagadoEn),
                  true,
                )}
                {...register("pagadoEn")}
              />
              <FieldDescription>Vacío = hora actual.</FieldDescription>
              <FieldError>{errors.pagadoEn?.message}</FieldError>
            </Field>
          </div>
        </FieldGroup>
      </Sheet.Body>

      <Sheet.Footer>
        <ActionButton
          type="button"
          variant="outline"
          onClick={onCancelar}
          disabled={pending}
          className="w-full sm:w-auto"
        >
          Cancelar
        </ActionButton>
        <ActionButton
          type="submit"
          disabled={pending || excedeSaldo || totalAbonado <= 0}
          className="w-full sm:w-auto"
        >
          {pending ? <Spinner data-icon="inline-start" /> : null}
          <span>
            {pending
              ? "Guardando..."
              : saldoRestante > 0
                ? "Registrar abono"
                : "Registrar pago"}
          </span>
        </ActionButton>
      </Sheet.Footer>
    </form>
  );
}

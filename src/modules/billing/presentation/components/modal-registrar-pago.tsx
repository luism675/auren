"use client";

import type { ReactNode } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { Controller, useForm, useWatch, type FieldPath } from "react-hook-form";
import {
  METODOS_PAGO,
  registrarPagoSchema,
  type MovimientoCajaDto,
  type RegistrarPagoInput,
} from "../../contracts";
import { useRegistrarPago } from "../hooks/use-cobros";
import { etiquetaMetodoPago } from "./badge-estado-cobro";
import { ApiError } from "@/shared/presentation/api-client";
import { formatCop } from "@/shared/presentation/format";
import { Button } from "@/shared/presentation/ui/button";
import { Dialog } from "@/shared/presentation/ui/dialog";
import { Input } from "@/shared/presentation/ui/input";
import { Label } from "@/shared/presentation/ui/label";
import { Select } from "@/shared/presentation/ui/select";
import { toast } from "@/shared/presentation/ui/toast";

const CAMPOS_PAGO = new Set(["monto", "metodo", "referencia", "numeroFactura", "pagadoEn"]);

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

function FormularioRegistrarPago({ movimiento, onClose }: { movimiento: MovimientoCajaDto; onClose: () => void }) {
  const registrarPago = useRegistrarPago();
  const { register, control, handleSubmit, setError, formState: { errors } } = useForm<RegistrarPagoInput>({
    resolver: zodResolver(registrarPagoSchema),
    mode: "onTouched",
    defaultValues: {
      monto: movimiento.saldoPendiente,
      metodo: movimiento.metodo ?? "TRANSFERENCIA",
      referencia: "",
      numeroFactura: movimiento.numeroFactura ?? "",
      pagadoEn: "",
    },
  });

  const montoActual = useWatch({ control, name: "monto" }) ?? 0;
  const saldoRestante = Math.max(0, movimiento.saldoPendiente - montoActual);

  async function onSubmit(values: RegistrarPagoInput) {
    try {
      const res = await registrarPago.mutateAsync({ id: movimiento.cobroId ?? movimiento.id, input: values });
      toast.success(res.estadoCaja === "PARCIAL" ? "Abono parcial registrado en caja" : "Pago completo registrado en caja");
      onClose();
    } catch (error) {
      if (error instanceof ApiError) {
        for (const detail of error.details ?? []) {
          if (detail.path && CAMPOS_PAGO.has(detail.path)) {
            setError(detail.path as FieldPath<RegistrarPagoInput>, { message: detail.message });
          }
        }
        toast.error(error.message);
        return;
      }
      toast.error("No pudimos registrar el pago. Revisa tu conexión e intenta de nuevo.");
    }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border bg-surface-subtle/45 px-4 py-3">
        <div className="min-w-0 space-y-0.5">
          <p className="font-mono text-xs font-semibold text-muted-foreground">#{movimiento.ordenNumero}</p>
          <p className="truncate text-sm font-semibold text-foreground">{movimiento.clienteNombre}</p>
          <p className="truncate text-xs text-muted-foreground">{movimiento.servicioNombre}</p>
        </div>
        <div className="text-right">
          <p className="text-xs text-muted-foreground">Saldo pendiente</p>
          <p className="text-lg font-semibold tabular-nums text-foreground">{formatCop(movimiento.saldoPendiente)}</p>
          {movimiento.valorPagado > 0 ? (
            <p className="text-[11px] text-muted-foreground tabular-nums">
              De {formatCop(movimiento.valor)} · abonado {formatCop(movimiento.valorPagado)}
            </p>
          ) : null}
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <Campo
          id="pago-monto"
          label="Monto a registrar (COP)"
          hint={saldoRestante > 0 ? `Quedará en pago parcial · saldo ${formatCop(saldoRestante)}` : "Liquida el total pendiente."}
          error={errors.monto?.message}
        >
          <Controller
            name="monto"
            control={control}
            render={({ field }) => (
              <Input
                id="pago-monto"
                type="number"
                min={1}
                max={movimiento.saldoPendiente}
                step={1000}
                inputMode="numeric"
                className="tabular-nums"
                aria-invalid={Boolean(errors.monto)}
                aria-describedby={describedBy("pago-monto", Boolean(errors.monto), true)}
                name={field.name}
                ref={field.ref}
                onBlur={field.onBlur}
                value={field.value === undefined ? "" : String(field.value)}
                onChange={(e) => {
                  const raw = e.target.value.trim();
                  field.onChange(raw === "" ? undefined : Number(raw));
                }}
              />
            )}
          />
        </Campo>

        <Campo id="pago-metodo" label="Método de pago" error={errors.metodo?.message}>
          <Select id="pago-metodo" aria-invalid={Boolean(errors.metodo)} aria-describedby={describedBy("pago-metodo", Boolean(errors.metodo))} {...register("metodo")}>
            {METODOS_PAGO.map((m) => <option key={m} value={m}>{etiquetaMetodoPago(m)}</option>)}
          </Select>
        </Campo>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <Campo id="pago-referencia" label="Referencia o comprobante (opcional)" error={errors.referencia?.message}>
          <Input id="pago-referencia" placeholder="Ej. TRF-908412" aria-invalid={Boolean(errors.referencia)} aria-describedby={describedBy("pago-referencia", Boolean(errors.referencia))} {...register("referencia")} />
        </Campo>
        <Campo id="pago-factura" label="Número de factura (opcional)" error={errors.numeroFactura?.message}>
          <Input id="pago-factura" placeholder="Ej. FE-4825" aria-invalid={Boolean(errors.numeroFactura)} aria-describedby={describedBy("pago-factura", Boolean(errors.numeroFactura))} {...register("numeroFactura")} />
        </Campo>
      </div>

      <Campo id="pago-fecha" label="Fecha y hora de pago (opcional)" hint="Si la dejas vacía, se registra con la hora actual." error={errors.pagadoEn?.message}>
        <Input id="pago-fecha" type="datetime-local" aria-invalid={Boolean(errors.pagadoEn)} aria-describedby={describedBy("pago-fecha", Boolean(errors.pagadoEn), true)} {...register("pagadoEn")} />
      </Campo>

      <div className="flex flex-col-reverse gap-2.5 border-t border-border pt-4 sm:flex-row sm:justify-end">
        <Button type="button" variant="outline" onClick={onClose} disabled={registrarPago.isPending}>Cancelar</Button>
        <Button type="submit" disabled={registrarPago.isPending}>
          {registrarPago.isPending ? "Guardando..." : saldoRestante > 0 ? "Registrar abono" : "Registrar pago"}
        </Button>
      </div>
    </form>
  );
}

export function ModalRegistrarPago({ movimiento, onClose }: { movimiento: MovimientoCajaDto | null; onClose: () => void }) {
  return (
    <Dialog
      open={movimiento !== null}
      onClose={onClose}
      size="md"
      title={movimiento ? `Registrar pago · #${movimiento.ordenNumero}` : "Registrar pago"}
      description="Registra un abono parcial o el pago total para actualizar la caja."
    >
      {movimiento ? <FormularioRegistrarPago key={movimiento.id} movimiento={movimiento} onClose={onClose} /> : null}
    </Dialog>
  );
}

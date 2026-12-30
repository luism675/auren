"use client";

import {
  Controller,
  type Control,
  type FieldErrors,
  type UseFormRegister,
  type UseFormSetValue,
} from "react-hook-form";
import { formatCop } from "@/shared/presentation/format";
import { Input } from "@/shared/presentation/ui/input";
import { Label } from "@/shared/presentation/ui/label";
import { Select } from "@/shared/presentation/ui/select";
import { cn } from "@/shared/presentation/ui/utils";
import {
  ESTADOS_PAGO_ORDEN,
  METODOS_PAGO_ORDEN,
  type ActualizarOrdenInput,
  type EstadoPagoOrden,
} from "../../contracts";
import { etiquetaEstadoPagoOrden, etiquetaMetodoPagoOrden } from "./etiquetas-pago-cita";

const parseNumero = (raw: string, fallback: number): number => {
  if (raw.trim() === "") return fallback;
  const parsed = Number(raw);
  return Number.isFinite(parsed) ? parsed : fallback;
};

const parseMontoNullable = (raw: string): number | null => {
  if (raw.trim() === "") return null;
  const parsed = Number(raw);
  return Number.isFinite(parsed) ? parsed : null;
};

export interface SeccionPagoEdicionCitaProps {
  control: Control<ActualizarOrdenInput>;
  register: UseFormRegister<ActualizarOrdenInput>;
  setValue: UseFormSetValue<ActualizarOrdenInput>;
  errors: FieldErrors<ActualizarOrdenInput>;
  valorCotizado: number | null;
  descuentoValor: number;
  estadoPago: EstadoPagoOrden;
  valorPagado: number;
}

export function SeccionPagoEdicionCita({
  control,
  register,
  setValue,
  errors,
  valorCotizado,
  descuentoValor,
  estadoPago,
  valorPagado,
}: SeccionPagoEdicionCitaProps) {
  const totalFinal = valorCotizado !== null ? Math.max(0, valorCotizado - descuentoValor) : null;
  const saldoPendiente =
    totalFinal !== null
      ? Math.max(0, totalFinal - (estadoPago === "PAGADO" ? totalFinal : valorPagado))
      : null;

  return (
    <div className="space-y-4 rounded-xl border border-border bg-surface-subtle/35 p-4">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h3 className="text-xs font-medium tracking-wide text-muted-foreground uppercase">
          Cotización, descuento y pago
        </h3>
        <span className="text-sm font-semibold text-foreground tabular-nums">
          Total: {formatCop(totalFinal)}
        </span>
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        <div className="space-y-1.5">
          <Label htmlFor="edit-valorCotizado">Valor cotizado (COP)</Label>
          <Controller
            name="valorCotizado"
            control={control}
            render={({ field }) => (
              <Input
                id="edit-valorCotizado"
                type="number"
                min={0}
                step={1000}
                inputMode="numeric"
                placeholder="Por cotizar"
                className="tabular-nums"
                aria-invalid={Boolean(errors.valorCotizado)}
                name={field.name}
                ref={field.ref}
                onBlur={field.onBlur}
                value={field.value === null || field.value === undefined ? "" : String(field.value)}
                onChange={(e) => field.onChange(parseMontoNullable(e.target.value))}
              />
            )}
          />
          {errors.valorCotizado?.message ? (
            <p className="text-xs text-destructive">{errors.valorCotizado.message}</p>
          ) : null}
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="edit-descuentoValor">Descuento (COP)</Label>
          <Controller
            name="descuentoValor"
            control={control}
            render={({ field }) => (
              <Input
                id="edit-descuentoValor"
                type="number"
                min={0}
                step={1000}
                inputMode="numeric"
                placeholder="0"
                className="tabular-nums"
                aria-invalid={Boolean(errors.descuentoValor)}
                name={field.name}
                ref={field.ref}
                onBlur={field.onBlur}
                value={field.value === 0 ? "" : String(field.value)}
                onChange={(e) => field.onChange(parseNumero(e.target.value, 0))}
              />
            )}
          />
          {errors.descuentoValor?.message ? (
            <p className="text-xs text-destructive">{errors.descuentoValor.message}</p>
          ) : null}
        </div>
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        <div className="space-y-1.5">
          <Label htmlFor="edit-cuponCodigo">Código de cupón</Label>
          <Input
            id="edit-cuponCodigo"
            placeholder="Ej. FOGATA01"
            className="font-mono uppercase"
            aria-invalid={Boolean(errors.cuponCodigo)}
            {...register("cuponCodigo")}
          />
          {errors.cuponCodigo?.message ? (
            <p className="text-xs text-destructive">{errors.cuponCodigo.message}</p>
          ) : null}
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="edit-metodoPagoAcordado">Método de pago</Label>
          <Controller
            name="metodoPagoAcordado"
            control={control}
            render={({ field }) => (
              <Select
                id="edit-metodoPagoAcordado"
                aria-invalid={Boolean(errors.metodoPagoAcordado)}
                value={field.value ?? ""}
                onBlur={field.onBlur}
                onChange={(e) => field.onChange(e.target.value || null)}
              >
                <option value="">Por definir</option>
                {METODOS_PAGO_ORDEN.map((m) => (
                  <option key={m} value={m}>
                    {etiquetaMetodoPagoOrden(m)}
                  </option>
                ))}
              </Select>
            )}
          />
          {errors.metodoPagoAcordado?.message ? (
            <p className="text-xs text-destructive">{errors.metodoPagoAcordado.message}</p>
          ) : null}
        </div>
      </div>

      <div className="space-y-1.5">
        <Label id="edit-estado-pago-label">Estado del pago</Label>
        <div
          role="group"
          aria-labelledby="edit-estado-pago-label"
          className="grid grid-cols-3 rounded-xl border border-border bg-surface-subtle p-1"
        >
          {ESTADOS_PAGO_ORDEN.map((opcion) => {
            const activo = estadoPago === opcion;
            return (
              <button
                key={opcion}
                type="button"
                aria-pressed={activo}
                onClick={() => {
                  setValue("estadoPago", opcion, { shouldValidate: true });
                  if (opcion === "PENDIENTE") {
                    setValue("valorPagado", 0, { shouldValidate: true });
                  } else if (opcion === "PAGADO" && totalFinal !== null) {
                    setValue("valorPagado", totalFinal, { shouldValidate: true });
                  }
                }}
                className={cn(
                  "cursor-pointer rounded-lg px-2 py-1.5 text-xs font-medium transition-[background-color,color,box-shadow] duration-150",
                  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                  activo
                    ? "bg-segmento text-foreground shadow-xs"
                    : "text-muted-foreground hover:text-foreground",
                )}
              >
                {etiquetaEstadoPagoOrden(opcion)}
              </button>
            );
          })}
        </div>
        {errors.estadoPago?.message ? (
          <p className="text-xs text-destructive">{errors.estadoPago.message}</p>
        ) : null}
      </div>

      {estadoPago === "PARCIAL" ? (
        <div className="space-y-1.5">
          <Label htmlFor="edit-valorPagado">Abono recibido (COP)</Label>
          <Controller
            name="valorPagado"
            control={control}
            render={({ field }) => (
              <Input
                id="edit-valorPagado"
                type="number"
                min={0}
                step={1000}
                inputMode="numeric"
                placeholder="Ej. 80000"
                className="tabular-nums"
                aria-invalid={Boolean(errors.valorPagado)}
                name={field.name}
                ref={field.ref}
                onBlur={field.onBlur}
                value={field.value === 0 ? "" : String(field.value)}
                onChange={(e) => field.onChange(parseNumero(e.target.value, 0))}
              />
            )}
          />
          <p className="text-xs text-muted-foreground tabular-nums">
            {saldoPendiente !== null
              ? `Saldo pendiente: ${formatCop(saldoPendiente)}`
              : "Ingresa primero el valor cotizado."}
          </p>
          {errors.valorPagado?.message ? (
            <p className="text-xs text-destructive">{errors.valorPagado.message}</p>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}

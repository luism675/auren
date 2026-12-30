"use client";

import type { ReactNode } from "react";
import { Controller, type Control, type FieldErrors, type UseFormRegister, type UseFormSetValue } from "react-hook-form";
import type { ServicioDto } from "@/modules/catalog/contracts";
import type { SedeDto } from "@/modules/customers/contracts";
import { formatCop } from "@/shared/presentation/format";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/shared/presentation/ui/card";
import { Input } from "@/shared/presentation/ui/input";
import { Label } from "@/shared/presentation/ui/label";
import { Select } from "@/shared/presentation/ui/select";
import { cn } from "@/shared/presentation/ui/utils";
import {
  ESTADOS_PAGO_ORDEN,
  METODOS_PAGO_ORDEN,
  type CrearOrdenInput,
  type EstadoPagoOrden,
} from "../../contracts";
import { ReferenciaCotizacion } from "./cotizacion-sugerida";
import { etiquetaEstadoPagoOrden, etiquetaMetodoPagoOrden } from "./etiquetas-pago-cita";
import { SeccionDescuentoCita } from "./seccion-descuento-cita";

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

function CampoPago({
  id,
  label,
  hint,
  error,
  children,
}: {
  id: string;
  label: string;
  hint?: string | null;
  error?: string;
  children: ReactNode;
}) {
  return (
    <div className="min-w-0 space-y-1.5">
      <Label htmlFor={id}>{label}</Label>
      {children}
      {hint ? <p className="text-xs text-muted-foreground">{hint}</p> : null}
      {error ? <p className="text-xs text-destructive">{error}</p> : null}
    </div>
  );
}

export interface SeccionPagoCitaProps {
  control: Control<CrearOrdenInput>;
  register: UseFormRegister<CrearOrdenInput>;
  setValue: UseFormSetValue<CrearOrdenInput>;
  errors: FieldErrors<CrearOrdenInput>;
  servicioSeleccionado: ServicioDto | null;
  sedeSeleccionada: SedeDto | null;
  valorCotizado: number | null;
  descuentoValor: number;
  cuponCodigo: string;
  estadoPago: EstadoPagoOrden;
  valorPagado: number;
}

export function SeccionPagoCita({
  control,
  register,
  setValue,
  errors,
  servicioSeleccionado,
  sedeSeleccionada,
  valorCotizado,
  descuentoValor,
  cuponCodigo,
  estadoPago,
  valorPagado,
}: SeccionPagoCitaProps) {
  const totalFinal =
    valorCotizado !== null ? Math.max(0, valorCotizado - descuentoValor) : null;
  const saldoPendiente =
    totalFinal !== null
      ? Math.max(0, totalFinal - (estadoPago === "PAGADO" ? totalFinal : valorPagado))
      : null;

  return (
    <Card>
      <CardHeader>
        <CardTitle>Cotización, descuento y pago</CardTitle>
        <CardDescription>
          Define el valor del servicio, posibles descuentos por referido y el estado inicial del pago.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <CampoPago
          id="valorCotizado"
          label="Valor cotizado (COP)"
          hint="Usa la referencia por m² como guía o ingresa cualquier valor acordado."
          error={errors.valorCotizado?.message}
        >
          <Controller
            name="valorCotizado"
            control={control}
            render={({ field }) => (
              <Input
                id="valorCotizado"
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
          <ReferenciaCotizacion
            servicio={servicioSeleccionado}
            sede={sedeSeleccionada}
            onAplicar={(valor) => setValue("valorCotizado", valor, { shouldValidate: true })}
          />
        </CampoPago>

        <SeccionDescuentoCita
          control={control}
          register={register}
          setValue={setValue}
          errors={errors}
          valorCotizado={valorCotizado}
          descuentoValor={descuentoValor}
          cuponCodigo={cuponCodigo}
        />

        <div className="grid gap-4 sm:grid-cols-2">
          <CampoPago
            id="metodoPagoAcordado"
            label="Método de pago"
            error={errors.metodoPagoAcordado?.message}
          >
            <Controller
              name="metodoPagoAcordado"
              control={control}
              render={({ field }) => (
                <Select
                  id="metodoPagoAcordado"
                  aria-invalid={Boolean(errors.metodoPagoAcordado)}
                  value={field.value ?? ""}
                  onBlur={field.onBlur}
                  onChange={(e) => {
                    const val = e.target.value;
                    field.onChange(val ? val : null);
                  }}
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
          </CampoPago>

          <div className="min-w-0 space-y-1.5">
            <Label id="estado-pago-label">Estado del pago</Label>
            <div
              role="group"
              aria-labelledby="estado-pago-label"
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
            {errors.estadoPago ? (
              <p className="text-xs text-destructive">{errors.estadoPago.message}</p>
            ) : null}
          </div>
        </div>

        {estadoPago === "PARCIAL" ? (
          <CampoPago
            id="valorPagado"
            label="Abono recibido (COP)"
            hint={
              saldoPendiente !== null
                ? `Saldo pendiente: ${formatCop(saldoPendiente)}`
                : "Ingresa primero el valor cotizado."
            }
            error={errors.valorPagado?.message}
          >
            <Controller
              name="valorPagado"
              control={control}
              render={({ field }) => (
                <Input
                  id="valorPagado"
                  type="number"
                  min={0}
                  step={1000}
                  inputMode="numeric"
                  placeholder="Ej. 80.000"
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
          </CampoPago>
        ) : null}
      </CardContent>
    </Card>
  );
}

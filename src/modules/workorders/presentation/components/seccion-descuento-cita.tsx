"use client";

import { useState } from "react";
import { ChevronDown, ChevronUp, Tag } from "lucide-react";
import { Controller, type Control, type FieldErrors, type UseFormRegister, type UseFormSetValue } from "react-hook-form";
import { formatCop } from "@/shared/presentation/format";
import { Input } from "@/shared/presentation/ui/input";
import { Label } from "@/shared/presentation/ui/label";
import type { CrearOrdenInput } from "../../contracts";

const DESCUENTOS_RAPIDOS = [5, 10, 15] as const;

const parseNumero = (raw: string, fallback: number): number => {
  if (raw.trim() === "") return fallback;
  const parsed = Number(raw);
  return Number.isFinite(parsed) ? parsed : fallback;
};

export interface SeccionDescuentoCitaProps {
  control: Control<CrearOrdenInput>;
  register: UseFormRegister<CrearOrdenInput>;
  setValue: UseFormSetValue<CrearOrdenInput>;
  errors: FieldErrors<CrearOrdenInput>;
  valorCotizado: number | null;
  descuentoValor: number;
  cuponCodigo: string;
}

export function SeccionDescuentoCita({
  control,
  register,
  setValue,
  errors,
  valorCotizado,
  descuentoValor,
  cuponCodigo,
}: SeccionDescuentoCitaProps) {
  const [verDescuento, setVerDescuento] = useState(false);
  const tieneDescuento =
    descuentoValor > 0 ||
    cuponCodigo.trim().length > 0 ||
    Boolean(errors.descuentoValor || errors.cuponCodigo);
  const mostrarDescuento = verDescuento || tieneDescuento;

  return (
    <div className="space-y-3">
      <button
        type="button"
        aria-expanded={mostrarDescuento}
        onClick={() => setVerDescuento((prev) => !prev)}
        className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg py-1 text-xs font-medium text-primary transition-colors hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        <Tag className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
        <span>
          {mostrarDescuento
            ? "Ocultar descuento y cupón"
            : "Aplicar descuento o cupón de referido (opcional)"}
        </span>
        {mostrarDescuento ? (
          <ChevronUp className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
        ) : (
          <ChevronDown className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
        )}
      </button>

      {mostrarDescuento ? (
        <div className="space-y-3 rounded-xl border border-border bg-surface-subtle/40 p-3.5">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="min-w-0 space-y-1.5">
              <Label htmlFor="cuponCodigo">Código de cupón o referido</Label>
              <Input
                id="cuponCodigo"
                placeholder="Ej. FOGATA01"
                className="font-mono uppercase"
                aria-invalid={Boolean(errors.cuponCodigo)}
                {...register("cuponCodigo")}
              />
              {errors.cuponCodigo?.message ? (
                <p className="text-xs text-destructive">{errors.cuponCodigo.message}</p>
              ) : null}
            </div>

            <div className="min-w-0 space-y-1.5">
              <Label htmlFor="descuentoValor">Descuento (COP)</Label>
              <Controller
                name="descuentoValor"
                control={control}
                render={({ field }) => (
                  <Input
                    id="descuentoValor"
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

          {valorCotizado !== null && valorCotizado > 0 ? (
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-xs text-muted-foreground">Descuento rápido:</span>
              {DESCUENTOS_RAPIDOS.map((pct) => {
                const monto = Math.round((valorCotizado * pct) / 100);
                return (
                  <button
                    key={pct}
                    type="button"
                    onClick={() => setValue("descuentoValor", monto, { shouldValidate: true })}
                    className="cursor-pointer rounded-lg border border-border bg-card px-2.5 py-1 text-xs font-medium text-foreground tabular-nums transition-colors hover:border-primary/40 hover:bg-primary/5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    {pct}% ({formatCop(monto)})
                  </button>
                );
              })}
              {descuentoValor > 0 ? (
                <button
                  type="button"
                  onClick={() => setValue("descuentoValor", 0, { shouldValidate: true })}
                  className="cursor-pointer rounded-lg px-2 py-1 text-xs font-medium text-muted-foreground hover:text-foreground"
                >
                  Quitar
                </button>
              ) : null}
            </div>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}

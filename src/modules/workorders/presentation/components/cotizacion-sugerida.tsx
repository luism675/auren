"use client";

import type { ServicioDto } from "@/modules/catalog/contracts";
import type { SedeDto } from "@/modules/customers/contracts";
import { formatAreaM2, formatCop, formatRangoM2 } from "@/shared/presentation/format";

export interface ReferenciaCotizacionData {
  etiquetaTarifaM2: string;
  areaM2: number | null;
  minEstimado: number | null;
  maxEstimado: number | null;
  puntoMedio: number | null;
}

export function calcularReferenciaCotizacion(
  servicio: ServicioDto | null,
  sede: SedeDto | null,
): ReferenciaCotizacionData | null {
  if (!servicio) return null;
  const { precioMinM2, precioMaxM2 } = servicio;
  if (precioMinM2 === null && precioMaxM2 === null) return null;

  const areaM2 = sede?.areaM2 ?? null;
  const etiquetaTarifaM2 = formatRangoM2(precioMinM2, precioMaxM2);
  if (areaM2 === null) {
    return { etiquetaTarifaM2, areaM2: null, minEstimado: null, maxEstimado: null, puntoMedio: null };
  }

  const minEstimado = precioMinM2 !== null ? Math.round(areaM2 * precioMinM2) : null;
  const maxEstimado = precioMaxM2 !== null ? Math.round(areaM2 * precioMaxM2) : null;
  const puntoMedio =
    minEstimado !== null && maxEstimado !== null
      ? Math.round((minEstimado + maxEstimado) / 2)
      : null;

  return { etiquetaTarifaM2, areaM2, minEstimado, maxEstimado, puntoMedio };
}

export function ReferenciaCotizacion({
  servicio,
  sede,
  onAplicar,
}: {
  servicio: ServicioDto | null;
  sede: SedeDto | null;
  onAplicar: (valor: number) => void;
}) {
  const ref = calcularReferenciaCotizacion(servicio, sede);
  if (!ref) return null;

  if (ref.areaM2 === null) {
    return (
      <p className="rounded-xl bg-surface-subtle/60 px-3 py-2 text-xs text-muted-foreground">
        Tarifa sugerida: <span className="font-medium text-foreground tabular-nums">{ref.etiquetaTarifaM2}</span> · Sin área registrada en la sede
      </p>
    );
  }

  const opciones: Array<{ label: string; valor: number }> = [];
  if (ref.minEstimado !== null) opciones.push({ label: "Mínimo", valor: ref.minEstimado });
  if (ref.puntoMedio !== null && ref.puntoMedio !== ref.minEstimado && ref.puntoMedio !== ref.maxEstimado) {
    opciones.push({ label: "Punto medio", valor: ref.puntoMedio });
  }
  if (ref.maxEstimado !== null && ref.maxEstimado !== ref.minEstimado) {
    opciones.push({ label: "Máximo", valor: ref.maxEstimado });
  }

  return (
    <div className="space-y-2 rounded-xl border border-border bg-surface-subtle/50 px-3 py-2.5 text-xs">
      <p className="text-muted-foreground">
        Referencia para <span className="font-medium text-foreground tabular-nums">{formatAreaM2(ref.areaM2)}</span>{" "}
        (<span className="tabular-nums">{ref.etiquetaTarifaM2}</span>):{" "}
        <span className="font-semibold text-foreground tabular-nums">
          {ref.minEstimado !== null && ref.maxEstimado !== null && ref.minEstimado !== ref.maxEstimado
            ? `${formatCop(ref.minEstimado)} – ${formatCop(ref.maxEstimado)}`
            : formatCop(ref.minEstimado ?? ref.maxEstimado)}
        </span>
      </p>
      {opciones.length > 0 ? (
        <div className="flex flex-wrap gap-1.5">
          {opciones.map((op) => (
            <button
              key={op.label}
              type="button"
              onClick={() => onAplicar(op.valor)}
              className="cursor-pointer rounded-lg border border-border bg-card px-2.5 py-1 text-xs font-medium text-foreground tabular-nums transition-colors hover:border-primary/40 hover:bg-primary/5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              {op.label}: {formatCop(op.valor)}
            </button>
          ))}
        </div>
      ) : null}
    </div>
  );
}

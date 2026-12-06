"use client";

import type { CajaResumenDto } from "../../contracts";
import { formatEntero, METODOS_RESUMEN } from "../lib/formato-contabilidad";
import { etiquetaMetodoPago } from "./badge-estado-cobro";
import { formatCop } from "@/shared/presentation/format";
import { Card } from "@/shared/presentation/ui/card";
import { Skeleton } from "@/shared/presentation/ui/skeleton";
import { cn } from "@/shared/presentation/ui/utils";

export function ResumenKpisContabilidad({ resumen }: { resumen: CajaResumenDto }) {
  const total = resumen.totalProyectado;
  const pctCajaRaw = total > 0 ? (resumen.enCaja / total) * 100 : 0;
  const pctCobrarRaw = total > 0 ? (resumen.porCobrar / total) * 100 : 0;
  const pctCotizadoRaw = total > 0 ? (resumen.soloCotizado / total) * 100 : 0;
  const pctCaja = Math.round(pctCajaRaw);
  const pctCobrar = Math.round(pctCobrarRaw);
  const pctCotizado = total > 0 ? Math.max(0, 100 - pctCaja - pctCobrar) : 0;

  const segmentos = [
    { label: "caja", pct: pctCaja, raw: pctCajaRaw, color: "bg-success" },
    { label: "por cobrar", pct: pctCobrar, raw: pctCobrarRaw, color: "bg-warning" },
    { label: "cotizado", pct: pctCotizado, raw: pctCotizadoRaw, color: "bg-info" },
  ] as const;

  return (
    <Card className="shrink-0 overflow-hidden">
      <dl className="grid grid-cols-1 gap-px bg-border sm:grid-cols-2 xl:grid-cols-4">
        <div className="min-w-0 bg-card px-4 py-3.5">
          <dt className="text-xs font-medium text-muted-foreground">En caja (cobrados)</dt>
          <dd className="mt-1 flex flex-col gap-2">
            <span className="text-xl font-semibold tracking-[-0.02em] text-foreground tabular-nums sm:text-2xl">
              {formatCop(resumen.enCaja)}
            </span>
            <div className="flex flex-wrap gap-x-3 gap-y-1 text-[11px] tabular-nums">
              {METODOS_RESUMEN.map((m) => {
                const monto = resumen.porMetodo.find((item) => item.metodo === m)?.total ?? 0;
                if (m === "OTRO" && monto === 0) return null;
                return (
                  <span key={m} className="inline-flex min-w-0 items-baseline gap-1 text-foreground">
                    <span className="text-muted-foreground">{etiquetaMetodoPago(m)}:</span>
                    <span className="font-medium">{formatCop(monto)}</span>
                  </span>
                );
              })}
            </div>
          </dd>
        </div>

        <div className="min-w-0 bg-card px-4 py-3.5">
          <dt className="text-xs font-medium text-muted-foreground">Por cobrar (pendientes)</dt>
          <dd className="mt-1 flex flex-col gap-2">
            <span className="text-xl font-semibold tracking-[-0.02em] text-foreground tabular-nums sm:text-2xl">
              {formatCop(resumen.porCobrar)}
            </span>
            <span className="text-xs text-muted-foreground tabular-nums">
              {formatEntero(resumen.porCobrarCount)} sin abono,{" "}
              {formatEntero(resumen.parciales)} con pago parcial
            </span>
          </dd>
        </div>

        <div className="min-w-0 bg-card px-4 py-3.5">
          <dt className="text-xs font-medium text-muted-foreground">Solo cotizados</dt>
          <dd className="mt-1 flex flex-col gap-2">
            <span className="text-xl font-semibold tracking-[-0.02em] text-foreground tabular-nums sm:text-2xl">
              {formatCop(resumen.soloCotizado)}
            </span>
            <span className="text-xs text-muted-foreground tabular-nums">
              {formatEntero(resumen.soloCotizadoCount)}{" "}
              {resumen.soloCotizadoCount === 1
                ? "cita programada o por confirmar"
                : "citas programadas o por confirmar"}
            </span>
          </dd>
        </div>

        <div className="min-w-0 bg-card px-4 py-3.5">
          <dt className="text-xs font-medium text-muted-foreground">Proyección total</dt>
          <dd className="mt-1 flex flex-col gap-2">
            <span className="text-xl font-semibold tracking-[-0.02em] text-foreground tabular-nums sm:text-2xl">
              {formatCop(resumen.totalProyectado)}
            </span>
            <div className="flex flex-col gap-1.5">
              <div
                role="img"
                aria-label={`Distribución proyectada: ${pctCaja}% en caja, ${pctCobrar}% por cobrar, ${pctCotizado}% cotizado`}
                className="flex h-1.5 w-full overflow-hidden rounded-full bg-surface-subtle"
              >
                {segmentos.map((seg) =>
                  seg.raw > 0 ? (
                    <span
                      key={seg.label}
                      className={cn("h-full", seg.color)}
                      style={{ width: `${seg.raw}%` }}
                    />
                  ) : null,
                )}
              </div>
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-muted-foreground tabular-nums">
                {segmentos.map((seg) => (
                  <span key={seg.label} className="inline-flex items-center gap-1">
                    <span
                      className={cn("size-1.5 rounded-full", seg.color)}
                      aria-hidden="true"
                    />
                    <span>
                      {seg.pct}% {seg.label}
                    </span>
                  </span>
                ))}
              </div>
            </div>
          </dd>
        </div>
      </dl>
    </Card>
  );
}

export function KpiCardsContabilidadSkeleton() {
  return (
    <Card className="shrink-0 overflow-hidden" aria-hidden="true">
      <div className="grid grid-cols-1 gap-px bg-border sm:grid-cols-2 xl:grid-cols-4">
        {[0, 1, 2, 3].map((index) => (
          <div key={index} className="flex flex-col gap-2 bg-card px-4 py-3.5">
            <Skeleton className="h-3.5 w-28" />
            <div className="flex flex-col gap-1.5">
              <Skeleton className="h-7 w-28" />
              <Skeleton className="h-3.5 w-full" />
            </div>
          </div>
        ))}
      </div>
    </Card>
  );
}

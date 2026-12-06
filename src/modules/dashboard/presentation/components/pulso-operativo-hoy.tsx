"use client";

import type { ReactNode } from "react";
import { formatCop } from "@/shared/presentation/format";
import { cn } from "@/shared/presentation/ui/utils";
import { formatEntero, pluralizar } from "../lib/formato-resumen";
import { useResumenContext } from "./resumen-provider";

function CeldaOperativa({
  etiqueta,
  valor,
  detalle,
  indicador,
}: {
  etiqueta: string;
  valor: string;
  detalle: string;
  indicador?: ReactNode;
}) {
  return (
    <div className="flex min-w-0 flex-col gap-1 bg-primary px-5 py-3.5 sm:px-6">
      <dt className="flex items-center gap-1.5 text-xs font-medium text-primary-foreground/75">
        {indicador}
        <span className="truncate">{etiqueta}</span>
      </dt>
      <dd className="flex flex-col gap-0.5">
        <span className="text-xl font-semibold tracking-[-0.02em] tabular-nums text-primary-foreground sm:text-2xl">
          {valor}
        </span>
        <span className="text-xs text-primary-foreground/70">{detalle}</span>
      </dd>
    </div>
  );
}

export function PulsoOperativoHoy() {
  const {
    state: { resumen, pctFinalizadoHoy },
    meta: { hoyHeadingId },
  } = useResumenContext();
  const { hoy } = resumen;

  const textoProgramadas =
    hoy.total === 0
      ? "Sin visitas programadas para hoy"
      : hoy.canceladas > 0
        ? `${pluralizar(hoy.total, "visita en agenda", "visitas en agenda")}, ${pluralizar(hoy.canceladas, "cancelada", "canceladas")}`
        : pluralizar(hoy.total, "visita en agenda", "visitas en agenda");

  return (
    <div className="overflow-hidden rounded-2xl border border-primary bg-primary text-primary-foreground shadow-card">
      <div className="flex flex-col gap-5 p-5 sm:p-6">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
          <div className="flex min-w-0 flex-col gap-1.5">
            <h2
              id={hoyHeadingId}
              className="text-sm font-medium text-primary-foreground/80"
            >
              Jornada de hoy
            </h2>
            <div className="flex flex-wrap items-baseline gap-x-2.5 gap-y-1">
              <span className="text-3xl font-semibold tracking-[-0.03em] tabular-nums sm:text-4xl">
                {formatEntero(hoy.finalizadas)}/{formatEntero(hoy.total)}
              </span>
              <span className="text-sm text-primary-foreground/80">
                visitas completadas
              </span>
            </div>
          </div>

          <dl className="grid grid-cols-1 gap-x-6 gap-y-3 min-[380px]:grid-cols-2 sm:flex sm:items-end sm:gap-8">
            <div className="flex min-w-0 flex-col gap-0.5">
              <dt className="text-xs font-medium text-primary-foreground/75">
                Valor del día
              </dt>
              <dd className="text-xl font-semibold tracking-[-0.02em] tabular-nums sm:text-2xl">
                {formatCop(hoy.valor)}
              </dd>
            </div>
            <div className="flex min-w-0 flex-col gap-0.5">
              <dt className="text-xs font-medium text-primary-foreground/75">
                Cobrado hoy
              </dt>
              <dd className="text-xl font-semibold tracking-[-0.02em] tabular-nums sm:text-2xl">
                {formatCop(hoy.cobrado)}
              </dd>
            </div>
          </dl>
        </div>

        <div className="flex flex-col gap-2">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
            <span className="text-primary-foreground/80">{textoProgramadas}</span>
            <span className="font-medium tabular-nums text-primary-foreground">
              {pctFinalizadoHoy}% de avance
            </span>
          </div>
          <div
            role="progressbar"
            aria-label="Avance de visitas completadas hoy"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={pctFinalizadoHoy}
            className="h-2 w-full overflow-hidden rounded-full bg-primary-foreground/15 ring-1 ring-inset ring-primary-foreground/10"
          >
            <div
              className={cn(
                "h-full rounded-full bg-highlight",
                "transition-[width] duration-300 ease-[cubic-bezier(0.23,1,0.32,1)] motion-reduce:transition-none",
              )}
              style={{ width: `${hoy.total > 0 ? pctFinalizadoHoy : 0}%` }}
            />
          </div>
        </div>
      </div>

      <dl className="grid grid-cols-2 gap-px border-t border-primary-foreground/15 bg-primary-foreground/15 sm:grid-cols-4">
        <CeldaOperativa
          etiqueta="En ejecución"
          valor={formatEntero(hoy.enProceso)}
          detalle={hoy.enProceso > 0 ? "Técnicos en campo" : "Sin técnicos en sitio"}
          indicador={
            hoy.enProceso > 0 ? (
              <span
                className="size-1.5 shrink-0 rounded-full bg-highlight"
                aria-hidden="true"
              />
            ) : null
          }
        />
        <CeldaOperativa
          etiqueta="Por atender"
          valor={formatEntero(hoy.pendientes)}
          detalle="Confirmadas o por confirmar"
        />
        <CeldaOperativa
          etiqueta="Finalizadas"
          valor={formatEntero(hoy.finalizadas)}
          detalle="Cerradas en el día"
        />
        <CeldaOperativa
          etiqueta="Canceladas"
          valor={formatEntero(hoy.canceladas)}
          detalle={hoy.canceladas > 0 ? "Anuladas hoy" : "Sin cancelaciones"}
        />
      </dl>
    </div>
  );
}

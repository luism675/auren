"use client";

import type { AuditoriaResumenDto } from "../../contracts";
import { Card } from "@/shared/presentation/ui/card";
import { Skeleton } from "@/shared/presentation/ui/skeleton";
import { formatDuracion } from "./badge-accion-auditoria";
import { formatEntero, pluralizar } from "./formato-detalle-log";

export function ResumenKpisAuditoria({ resumen }: { resumen: AuditoriaResumenDto }) {
  const metricas = [
    {
      label: "Usuarios en línea",
      valor: formatEntero(resumen.usuariosEnLinea),
      detalle: `${pluralizar(resumen.sesionesHoy, "sesión", "sesiones")} hoy`,
    },
    {
      label: "Tiempo promedio",
      valor: formatDuracion(resumen.tiempoPromedioMinutos),
      detalle: "Duración media de sesión",
    },
    {
      label: "Eventos hoy",
      valor: formatEntero(resumen.eventosHoy),
      detalle: "Movimientos registrados hoy",
    },
    {
      label: "Borrados y bajas",
      valor: formatEntero(resumen.eliminacionesRecientes),
      detalle: "Eliminaciones y archivos recientes",
    },
  ] as const;

  return (
    <Card className="shrink-0 overflow-hidden">
      <dl className="grid grid-cols-1 gap-px bg-border sm:grid-cols-2 xl:grid-cols-4">
        {metricas.map(({ label, valor, detalle }) => (
          <div key={label} className="min-w-0 bg-card px-4 py-3">
            <dt className="text-xs font-medium text-muted-foreground">{label}</dt>
            <dd className="mt-1 flex flex-col gap-0.5">
              <span className="text-xl font-semibold tracking-[-0.02em] text-foreground tabular-nums sm:text-2xl">
                {valor}
              </span>
              <span className="text-xs text-muted-foreground tabular-nums">
                {detalle}
              </span>
            </dd>
          </div>
        ))}
      </dl>
    </Card>
  );
}

export function KpiCardsAuditoriaSkeleton() {
  return (
    <Card className="shrink-0 overflow-hidden" aria-hidden="true">
      <div className="grid grid-cols-1 gap-px bg-border sm:grid-cols-2 xl:grid-cols-4">
        {[0, 1, 2, 3].map((index) => (
          <div key={index} className="flex flex-col gap-2 bg-card px-4 py-3">
            <Skeleton className="h-3.5 w-24" />
            <div className="flex flex-col gap-1">
              <Skeleton className="h-7 w-16" />
              <Skeleton className="h-3 w-28" />
            </div>
          </div>
        ))}
      </div>
    </Card>
  );
}

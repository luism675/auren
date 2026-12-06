"use client";

import type { RetencionResumenDto } from "../../contracts";
import { formatEntero, pluralizarRetencion } from "../lib/formato-retencion";
import { Card } from "@/shared/presentation/ui/card";
import { Skeleton } from "@/shared/presentation/ui/skeleton";

export function ResumenKpisRetencion({ resumen }: { resumen: RetencionResumenDto }) {
  const metricas = [
    {
      label: "Refuerzos por vencer",
      valor: formatEntero(resumen.porVencerTotal),
      detalle: pluralizarRetencion(resumen.vencidosCount, "vencido", "vencidos"),
    },
    {
      label: "Inconformes sin atender",
      valor: formatEntero(resumen.inconformesSinAtender),
      detalle:
        resumen.inconformesSinAtender > 0
          ? "Requieren seguimiento pronto"
          : "Sin novedades pendientes",
    },
    {
      label: "Satisfacción promedio",
      valor: resumen.puntajePromedio !== null ? `${resumen.puntajePromedio} / 5` : "Sin datos",
      detalle: "Promedio en valoraciones recibidas",
    },
    {
      label: "Referidos activos",
      valor: formatEntero(resumen.referidosActivos),
      detalle: pluralizarRetencion(resumen.referidosConvertidos, "convertido", "convertidos"),
    },
  ] as const;

  return (
    <Card className="shrink-0 overflow-hidden">
      <dl className="grid grid-cols-2 gap-px bg-border xl:grid-cols-4">
        {metricas.map(({ label, valor, detalle }) => (
          <div key={label} className="min-w-0 bg-card px-4 py-3">
            <dt className="text-xs font-medium text-muted-foreground">{label}</dt>
            <dd className="mt-1 flex flex-col gap-0.5">
              <span className="text-xl font-semibold tracking-[-0.02em] text-foreground tabular-nums sm:text-2xl">
                {valor}
              </span>
              <span className="text-xs text-muted-foreground tabular-nums">{detalle}</span>
            </dd>
          </div>
        ))}
      </dl>
    </Card>
  );
}

export function KpiCardsRetencionSkeleton() {
  return (
    <Card className="shrink-0 overflow-hidden" aria-hidden="true">
      <div className="grid grid-cols-2 gap-px bg-border xl:grid-cols-4">
        {[0, 1, 2, 3].map((index) => (
          <div key={index} className="flex flex-col gap-2 bg-card px-4 py-3">
            <Skeleton className="h-3.5 w-28" />
            <div className="flex flex-col gap-1">
              <Skeleton className="h-7 w-16" />
              <Skeleton className="h-3 w-24" />
            </div>
          </div>
        ))}
      </div>
    </Card>
  );
}

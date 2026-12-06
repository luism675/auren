"use client";

import type { ServicioDto } from "../../contracts";
import { formatEntero } from "../lib/formato-servicios";
import { formatCop } from "@/shared/presentation/format";
import { Card } from "@/shared/presentation/ui/card";
import { Skeleton } from "@/shared/presentation/ui/skeleton";

export function ResumenKpisServicios({ servicios }: { servicios: ServicioDto[] }) {
  const total = servicios.length;
  const activos = servicios.filter((s) => s.activo).length;
  const inactivos = total - activos;
  const conRefuerzo = servicios.filter((s) => s.frecuenciaRefuerzoDias !== null).length;
  const tarifasMedias = servicios
    .map((s) => {
      if (s.precioMinM2 !== null && s.precioMaxM2 !== null) {
        return (s.precioMinM2 + s.precioMaxM2) / 2;
      }
      return s.precioMinM2 ?? s.precioMaxM2;
    })
    .filter((v): v is number => v !== null);
  const tarifaPromedioM2 =
    tarifasMedias.length > 0
      ? Math.round(tarifasMedias.reduce((acc, v) => acc + v, 0) / tarifasMedias.length)
      : null;

  const metricas = [
    {
      label: "Total servicios",
      valor: formatEntero(total),
      detalle:
        total > 0
          ? `${formatEntero(inactivos)} ${inactivos === 1 ? "inactivo" : "inactivos"}`
          : "Catálogo vacío",
    },
    {
      label: "Activos",
      valor: formatEntero(activos),
      detalle:
        total > 0
          ? `${Math.round((activos / total) * 100)}% del catálogo`
          : "Sin servicios aún",
    },
    {
      label: "Con refuerzo",
      valor: formatEntero(conRefuerzo),
      detalle: total > 0 ? "Con frecuencia de seguimiento" : "Sin servicios aún",
    },
    {
      label: "Tarifa promedio / m²",
      valor: tarifaPromedioM2 !== null ? `${formatCop(tarifaPromedioM2)} / m²` : "Por cotizar",
      detalle:
        tarifasMedias.length > 0
          ? `Sobre ${formatEntero(tarifasMedias.length)} ${tarifasMedias.length === 1 ? "servicio con tarifa" : "servicios con tarifa"}`
          : "Sin tarifas definidas",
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

export function KpiCardsServiciosSkeleton() {
  return (
    <Card className="shrink-0 overflow-hidden" aria-hidden="true">
      <div className="grid grid-cols-2 gap-px bg-border xl:grid-cols-4">
        {[0, 1, 2, 3].map((index) => (
          <div key={index} className="flex flex-col gap-2 bg-card px-4 py-3">
            <Skeleton className="h-3.5 w-28" />
            <div className="flex flex-col gap-1">
              <Skeleton className="h-7 w-20" />
              <Skeleton className="h-3 w-28" />
            </div>
          </div>
        ))}
      </div>
    </Card>
  );
}

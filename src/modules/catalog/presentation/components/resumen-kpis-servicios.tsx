"use client";

import {
  CheckCircle2,
  CircleDollarSign,
  ShieldCheck,
  Wrench,
  type LucideIcon,
} from "lucide-react";
import type { ServicioDto } from "../../contracts";
import { formatCop } from "@/shared/presentation/format";
import { Card, CardContent } from "@/shared/presentation/ui/card";
import { Skeleton } from "@/shared/presentation/ui/skeleton";

const KPI_DELAYS_MS = [0, 35, 60, 80] as const;

function KpiCard({
  label,
  valor,
  detalle,
  icon: Icon,
  delayMs,
}: {
  label: string;
  valor: string | number;
  detalle: string;
  icon: LucideIcon;
  delayMs: number;
}) {
  return (
    <Card
      className="transition-[opacity,transform] duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] starting:translate-y-1.5 starting:opacity-0 motion-reduce:starting:translate-y-0"
      style={{ transitionDelay: `${delayMs}ms` }}
    >
      <CardContent className="p-5 sm:p-5">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <p className="text-xs font-medium text-muted-foreground">{label}</p>
            <p className="mt-2 truncate text-2xl font-semibold tracking-[-0.02em] text-foreground tabular-nums sm:text-[28px]">
              {valor}
            </p>
            <p className="mt-1 text-xs text-muted-foreground tabular-nums">{detalle}</p>
          </div>
          <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-surface-subtle text-primary">
            <Icon className="size-4" aria-hidden="true" />
          </span>
        </div>
      </CardContent>
    </Card>
  );
}

export function KpiCardsServiciosSkeleton() {
  return (
    <div className="grid shrink-0 gap-4 sm:grid-cols-2 xl:grid-cols-4" aria-hidden="true">
      {[0, 1, 2, 3].map((index) => (
        <Card key={index}>
          <CardContent className="p-5 sm:p-5">
            <div className="flex items-start justify-between gap-3">
              <div className="flex flex-col gap-2.5">
                <Skeleton className="h-4 w-28" />
                <Skeleton className="h-8 w-24" />
                <Skeleton className="h-3.5 w-32" />
              </div>
              <Skeleton className="size-9 shrink-0 rounded-xl" />
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}

export function ResumenKpisServicios({ servicios }: { servicios: ServicioDto[] }) {
  const total = servicios.length;
  const activos = servicios.filter((s) => s.activo).length;
  const inactivos = total - activos;
  const conCertificado = servicios.filter((s) => s.requiereCertificado).length;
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

  const kpis = [
    {
      label: "Total servicios",
      valor: total,
      detalle:
        total > 0 ? `${inactivos} ${inactivos === 1 ? "inactivo" : "inactivos"}` : "Catálogo vacío",
      icon: Wrench,
    },
    {
      label: "Activos",
      valor: activos,
      detalle: total > 0 ? `${Math.round((activos / total) * 100)}% del catálogo` : "Sin servicios aún",
      icon: CheckCircle2,
    },
    {
      label: "Con certificado",
      valor: conCertificado,
      detalle: total > 0 ? "Requieren certificado sanitario" : "Sin servicios aún",
      icon: ShieldCheck,
    },
    {
      label: "Tarifa promedio / m²",
      valor: tarifaPromedioM2 !== null ? `${formatCop(tarifaPromedioM2)} / m²` : "Por cotizar",
      detalle:
        tarifasMedias.length > 0
          ? `Sobre ${tarifasMedias.length} ${tarifasMedias.length === 1 ? "servicio con tarifa" : "servicios con tarifa"}`
          : "Sin tarifas definidas",
      icon: CircleDollarSign,
    },
  ];

  return (
    <div className="grid shrink-0 gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {kpis.map((kpi, index) => (
        <KpiCard
          key={kpi.label}
          label={kpi.label}
          valor={kpi.valor}
          detalle={kpi.detalle}
          icon={kpi.icon}
          delayMs={KPI_DELAYS_MS[index] ?? 80}
        />
      ))}
    </div>
  );
}

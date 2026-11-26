"use client";

import { Activity, Clock, Trash2, Users, type LucideIcon } from "lucide-react";
import type { AuditoriaResumenDto } from "../../contracts";
import { Card, CardContent } from "@/shared/presentation/ui/card";
import { Skeleton } from "@/shared/presentation/ui/skeleton";
import { formatDuracion } from "./badge-accion-auditoria";

export function ResumenKpisAuditoria({ resumen }: { resumen: AuditoriaResumenDto }) {
  const kpis: ReadonlyArray<{
    label: string;
    valor: string | number;
    detalle: string;
    icon: LucideIcon;
  }> = [
    {
      label: "Usuarios en línea",
      valor: resumen.usuariosEnLinea,
      detalle: `${resumen.sesionesHoy} ${resumen.sesionesHoy === 1 ? "sesión hoy" : "sesiones hoy"}`,
      icon: Users,
    },
    {
      label: "Tiempo promedio",
      valor: formatDuracion(resumen.tiempoPromedioMinutos),
      detalle: "Duración media de sesión",
      icon: Clock,
    },
    {
      label: "Eventos hoy",
      valor: resumen.eventosHoy,
      detalle: "Movimientos registrados hoy",
      icon: Activity,
    },
    {
      label: "Borrados y bajas",
      valor: resumen.eliminacionesRecientes,
      detalle: "Eliminaciones y archivos recientes",
      icon: Trash2,
    },
  ];

  return (
    <div className="grid shrink-0 gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {kpis.map(({ label, valor, detalle, icon: Icon }, index) => (
        <Card
          key={label}
          className="transition-[opacity,transform] duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] starting:translate-y-1.5 starting:opacity-0 motion-reduce:starting:translate-y-0"
          style={{ transitionDelay: `${index * 35}ms` }}
        >
          <CardContent className="p-4 sm:p-4">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <p className="text-xs font-medium text-muted-foreground">{label}</p>
                <p className="mt-1.5 text-2xl font-semibold tracking-[-0.02em] text-foreground tabular-nums xl:text-3xl">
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
      ))}
    </div>
  );
}

export function KpiCardsAuditoriaSkeleton() {
  return (
    <div className="grid shrink-0 gap-4 sm:grid-cols-2 xl:grid-cols-4" aria-hidden="true">
      {[0, 1, 2, 3].map((index) => (
        <Card key={index}>
          <CardContent className="p-4 sm:p-4">
            <div className="flex items-start justify-between gap-3">
              <div className="flex flex-col gap-2.5">
                <Skeleton className="h-4 w-28" />
                <Skeleton className="h-8 w-16" />
                <Skeleton className="h-3.5 w-24" />
              </div>
              <Skeleton className="size-9 shrink-0 rounded-xl" />
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}

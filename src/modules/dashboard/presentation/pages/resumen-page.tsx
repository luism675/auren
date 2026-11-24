"use client";

import {
  CalendarDays,
  CheckCircle2,
  Clock,
  Info,
  Receipt,
  TrendingUp,
  Users,
  Wallet,
} from "lucide-react";
import { useResumen } from "../hooks/use-resumen";
import { AgendaHoy } from "../components/agenda-hoy";
import { AlertasPanel } from "../components/alertas-panel";
import { KpiCard, KpisSkeleton } from "../components/kpi-card";
import { OrdenesPorEstado } from "../components/ordenes-por-estado";
import { ServiciosTop } from "../components/servicios-top";
import { formatCop, formatFechaLarga } from "@/shared/presentation/format";
import { Card, CardContent } from "@/shared/presentation/ui/card";
import { Skeleton } from "@/shared/presentation/ui/skeleton";

function EncabezadoSeccion({ titulo, detalle }: { titulo: string; detalle: string }) {
  return (
    <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
      <h2 className="text-sm font-semibold tracking-[-0.01em] text-foreground">{titulo}</h2>
      <p className="text-xs text-muted-foreground">{detalle}</p>
    </div>
  );
}

export function ResumenPage() {
  const { data, isLoading } = useResumen();

  const cabecera = (
    <div className="flex shrink-0 flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
      <div>
        <h1 className="text-2xl font-semibold tracking-[-0.02em] text-foreground sm:text-[28px]">
          Resumen
        </h1>
        <p className="mt-0.5 text-sm text-muted-foreground">
          {data ? formatFechaLarga(data.hoy.fecha) : "Operación del día y acumulado histórico"}
        </p>
      </div>
      <span className="inline-flex items-center gap-1.5 self-start rounded-full border border-border bg-card px-3 py-1.5 text-xs font-medium text-muted-foreground sm:self-auto">
        <Info className="h-3.5 w-3.5" aria-hidden="true" />
        Datos de ejemplo
      </span>
    </div>
  );

  if (isLoading || !data) {
    return (
      <div className="flex min-h-0 flex-1 flex-col gap-4 md:h-full md:overflow-y-auto">
        {cabecera}
        <div className="space-y-4" aria-hidden="true">
          <KpisSkeleton />
          <div className="grid gap-4 lg:grid-cols-3">
            <Card className="lg:col-span-2">
              <CardContent>
                <Skeleton className="h-64 w-full" />
              </CardContent>
            </Card>
            <Card>
              <CardContent>
                <Skeleton className="h-64 w-full" />
              </CardContent>
            </Card>
          </div>
          <KpisSkeleton />
        </div>
      </div>
    );
  }

  const { hoy, total, alertas } = data;
  const pctFinalizadoHoy = hoy.total > 0 ? Math.round((hoy.finalizadas / hoy.total) * 100) : 0;
  const detalleHoy =
    hoy.canceladas > 0
      ? `${hoy.pendientes} pendientes · ${hoy.canceladas} canceladas`
      : `${hoy.pendientes} ${hoy.pendientes === 1 ? "pendiente" : "pendientes"}`;

  return (
    <div className="flex min-h-0 flex-1 flex-col gap-5 md:h-full md:overflow-y-auto md:pr-1">
      {cabecera}

      <section aria-label="Resumen del día" className="space-y-3">
        <EncabezadoSeccion titulo="Hoy" detalle="Agenda y cobros del día en curso" />
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <KpiCard
            etiqueta="Servicios de hoy"
            valor={String(hoy.total)}
            detalle={detalleHoy}
            icono={<CalendarDays className="h-4 w-4" />}
          />
          <KpiCard
            etiqueta="En proceso"
            valor={String(hoy.enProceso)}
            detalle="Técnicos en campo ahora"
            icono={<Clock className="h-4 w-4" />}
            acento="warning"
          />
          <KpiCard
            etiqueta="Finalizados hoy"
            valor={String(hoy.finalizadas)}
            detalle={`${pctFinalizadoHoy}% de la agenda del día`}
            icono={<CheckCircle2 className="h-4 w-4" />}
            acento="success"
          />
          <KpiCard
            etiqueta="Valor del día"
            valor={formatCop(hoy.valor)}
            detalle={`Cobrado hoy ${formatCop(hoy.cobrado)}`}
            icono={<Wallet className="h-4 w-4" />}
            acento="info"
          />
        </div>
      </section>

      <div className="grid gap-4 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <AgendaHoy agenda={hoy.agenda} />
        </div>
        <AlertasPanel alertas={alertas} />
      </div>

      <section aria-label="Acumulado histórico" className="space-y-3">
        <EncabezadoSeccion
          titulo="Acumulado histórico"
          detalle="Todo lo registrado desde la primera orden"
        />
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <KpiCard
            etiqueta="Órdenes totales"
            valor={String(total.ordenes)}
            detalle={`${total.finalizadas} finalizadas · ${total.canceladas} canceladas`}
            icono={<CalendarDays className="h-4 w-4" />}
          />
          <KpiCard
            etiqueta="Facturado"
            valor={formatCop(total.valorCotizado)}
            detalle={`Ticket promedio ${formatCop(total.ticketPromedio)}`}
            icono={<Receipt className="h-4 w-4" />}
          />
          <KpiCard
            etiqueta="Cobrado"
            valor={formatCop(total.cobrado)}
            detalle={`${total.tasaFinalizacion}% de las órdenes se finalizó`}
            icono={<TrendingUp className="h-4 w-4" />}
            acento="success"
          />
          <KpiCard
            etiqueta="Por cobrar"
            valor={formatCop(total.porCobrar)}
            detalle={`${total.clientesAtendidos} ${total.clientesAtendidos === 1 ? "cliente atendido" : "clientes atendidos"}`}
            icono={<Users className="h-4 w-4" />}
            acento={total.porCobrar > 0 ? "warning" : "default"}
          />
        </div>
      </section>

      <div className="grid gap-4 pb-1 lg:grid-cols-2">
        <OrdenesPorEstado porEstado={total.porEstado} totalOrdenes={total.ordenes} />
        <ServiciosTop porServicio={total.porServicio} />
      </div>
    </div>
  );
}

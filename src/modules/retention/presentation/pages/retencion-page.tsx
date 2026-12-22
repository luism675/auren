"use client";

import type { ReactNode } from "react";
import { CalendarClock, Gift, MessageSquareHeart, SearchX } from "lucide-react";
import { BarraFiltrosRetencion } from "../components/barra-filtros-retencion";
import { DetallePorVencerSheet } from "../components/detalle-por-vencer-sheet";
import { DetalleValoracionSheet } from "../components/detalle-valoracion-sheet";
import { GestionarReferidoSheet } from "../components/gestionar-referido-sheet";
import {
  KpiCardsRetencionSkeleton,
  ResumenKpisRetencion,
} from "../components/resumen-kpis-retencion";
import { RetencionProvider, useRetencion } from "../components/retencion-provider";
import { TablaPorVencer, TablaPorVencerSkeleton } from "../components/tabla-por-vencer";
import { TablaReferidos, TablaReferidosSkeleton } from "../components/tabla-referidos";
import { TablaValoraciones, TablaValoracionesSkeleton } from "../components/tabla-valoraciones";
import {
  ActionButton,
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "../components/ui-primitivos-retencion";
import { Tabs } from "../components/ui-tabs-retencion";
import { TABS_RETENCION, type TabRetencion } from "../lib/formato-retencion";
import { EstadoError } from "@/shared/presentation/ui/estado-error";
import { cn } from "@/shared/presentation/ui/utils";

const EMPTY_META: Record<TabRetencion, { icon: ReactNode; titulo: string; descripcion: string }> = {
  "por-vencer": {
    icon: <CalendarClock aria-hidden="true" />,
    titulo: "No hay refuerzos próximos a vencer",
    descripcion:
      "Cuando los servicios finalizados entren en su ventana de seguimiento aparecerán aquí.",
  },
  valoraciones: {
    icon: <MessageSquareHeart aria-hidden="true" />,
    titulo: "Aún no hay valoraciones registradas",
    descripcion:
      "Las encuestas enviadas por los clientes desde su portal se mostrarán en esta bandeja.",
  },
  referidos: {
    icon: <Gift aria-hidden="true" />,
    titulo: "Aún no hay referidos registrados",
    descripcion: "Cuando un cliente recomiende un contacto desde su portal aparecerá aquí.",
  },
};

function ContenidoRetencion() {
  const {
    state: {
      tab,
      hayFiltros,
      resumen,
      porVencerTotal,
      valoracionesTotal,
      referidosTotal,
      isLoadingResumen,
      isErrorResumen,
      isLoadingTabla,
      isPlaceholderData,
      isError,
      errorMensaje,
    },
    actions: { setTab, limpiarFiltros, reintentar, reintentarResumen },
  } = useRetencion();

  const itemsVisiblesCount =
    tab === "por-vencer"
      ? porVencerTotal
      : tab === "valoraciones"
        ? valoracionesTotal
        : referidosTotal;

  const emptyMeta = EMPTY_META[tab];

  return (
    <Tabs.Root value={tab} onValueChange={setTab}>
      <section className="flex min-h-0 flex-1 flex-col gap-4 md:h-full md:overflow-hidden">
        <header className="flex shrink-0 flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div className="min-w-0">
            <h1 className="text-2xl font-semibold tracking-[-0.02em] text-foreground sm:text-[28px]">
              Retención de clientes
            </h1>
            <p className="mt-0.5 text-sm text-muted-foreground">
              Refuerzos próximos a vencer, seguimiento de valoraciones y programa de referidos
            </p>
          </div>

          <Tabs.List label="Secciones de retención">
            {TABS_RETENCION.map((opcion) => (
              <Tabs.Trigger key={opcion.value} value={opcion.value}>
                {opcion.label}
              </Tabs.Trigger>
            ))}
          </Tabs.List>
        </header>

        {isLoadingResumen ? (
          <KpiCardsRetencionSkeleton />
        ) : resumen ? (
          <ResumenKpisRetencion resumen={resumen} />
        ) : isErrorResumen ? (
          <EstadoError
            mensaje="No pudimos cargar los indicadores de retención."
            onReintentar={reintentarResumen}
          />
        ) : null}

        <BarraFiltrosRetencion />

        {isLoadingTabla ? (
          tab === "por-vencer" ? (
            <TablaPorVencerSkeleton />
          ) : tab === "valoraciones" ? (
            <TablaValoracionesSkeleton />
          ) : (
            <TablaReferidosSkeleton />
          )
        ) : isError ? (
          <EstadoError mensaje={errorMensaje} onReintentar={reintentar} />
        ) : itemsVisiblesCount === 0 && hayFiltros ? (
          <Empty>
            <EmptyHeader>
              <EmptyMedia variant="icon">
                <SearchX aria-hidden="true" />
              </EmptyMedia>
              <EmptyTitle>Sin resultados con esos filtros</EmptyTitle>
              <EmptyDescription>
                Ajusta la búsqueda o cambia el filtro seleccionado para ver más registros.
              </EmptyDescription>
            </EmptyHeader>
            <EmptyContent>
              <ActionButton type="button" variant="outline" onClick={limpiarFiltros}>
                Limpiar filtros
              </ActionButton>
            </EmptyContent>
          </Empty>
        ) : itemsVisiblesCount === 0 ? (
          <Empty>
            <EmptyHeader>
              <EmptyMedia variant="icon">{emptyMeta.icon}</EmptyMedia>
              <EmptyTitle>{emptyMeta.titulo}</EmptyTitle>
              <EmptyDescription>{emptyMeta.descripcion}</EmptyDescription>
            </EmptyHeader>
          </Empty>
        ) : (
          <>
            <Tabs.Content
              value="por-vencer"
              className={cn(
                "flex min-h-0 flex-1 flex-col transition-opacity duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] md:overflow-hidden",
                isPlaceholderData && "opacity-65",
              )}
            >
              <TablaPorVencer />
            </Tabs.Content>

            <Tabs.Content
              value="valoraciones"
              className={cn(
                "flex min-h-0 flex-1 flex-col transition-opacity duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] md:overflow-hidden",
                isPlaceholderData && "opacity-65",
              )}
            >
              <TablaValoraciones />
            </Tabs.Content>

            <Tabs.Content
              value="referidos"
              className={cn(
                "flex min-h-0 flex-1 flex-col transition-opacity duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] md:overflow-hidden",
                isPlaceholderData && "opacity-65",
              )}
            >
              <TablaReferidos />
            </Tabs.Content>
          </>
        )}

        <DetallePorVencerSheet />
        <DetalleValoracionSheet />
        <GestionarReferidoSheet />
      </section>
    </Tabs.Root>
  );
}

export function RetencionPage() {
  return (
    <RetencionProvider>
      <ContenidoRetencion />
    </RetencionProvider>
  );
}

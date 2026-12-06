"use client";

import { Receipt, Wallet } from "lucide-react";
import { BarraFiltrosCaja } from "../components/barra-filtros-caja";
import { ContabilidadProvider, useContabilidad } from "../components/contabilidad-provider";
import { MovimientoCajaSheet } from "../components/movimiento-caja-sheet";
import {
  KpiCardsContabilidadSkeleton,
  ResumenKpisContabilidad,
} from "../components/resumen-kpis-contabilidad";
import { TablaCaja, TablaCajaSkeleton } from "../components/tabla-caja";
import {
  ActionButton,
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "../components/ui-primitivos-contabilidad";
import { EstadoError } from "@/shared/presentation/ui/estado-error";
import { cn } from "@/shared/presentation/ui/utils";

function ContenidoContabilidad() {
  const {
    state: {
      hayFiltros,
      resumen,
      itemsTotal,
      isLoading,
      isPlaceholderData,
      isError,
      errorMensaje,
    },
    actions: { limpiarFiltros, reintentar },
  } = useContabilidad();

  return (
    <section className="flex min-h-0 flex-1 flex-col gap-4 md:h-full md:overflow-hidden">
      <header className="shrink-0">
        <h1 className="text-2xl font-semibold tracking-[-0.02em] text-foreground sm:text-[28px]">
          Contabilidad y caja
        </h1>
        <p className="mt-0.5 text-sm text-muted-foreground">
          Control de ingresos cobrados, cartera pendiente y servicios cotizados
        </p>
      </header>

      {isLoading ? (
        <KpiCardsContabilidadSkeleton />
      ) : !isError && resumen ? (
        <ResumenKpisContabilidad resumen={resumen} />
      ) : null}

      <BarraFiltrosCaja />

      <div
        className={cn(
          "flex min-h-0 flex-1 flex-col transition-opacity duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] md:overflow-hidden",
          isPlaceholderData && "opacity-65",
        )}
      >
        {isLoading ? (
          <TablaCajaSkeleton />
        ) : isError ? (
          <EstadoError mensaje={errorMensaje} onReintentar={reintentar} />
        ) : itemsTotal === 0 && hayFiltros ? (
          <Empty>
            <EmptyHeader>
              <EmptyMedia variant="icon">
                <Receipt aria-hidden="true" />
              </EmptyMedia>
              <EmptyTitle>Sin movimientos con esos filtros</EmptyTitle>
              <EmptyDescription>
                Ajusta la búsqueda, el estado de caja o el método de pago seleccionado.
              </EmptyDescription>
            </EmptyHeader>
            <EmptyContent>
              <ActionButton type="button" variant="outline" onClick={limpiarFiltros}>
                Limpiar filtros
              </ActionButton>
            </EmptyContent>
          </Empty>
        ) : itemsTotal === 0 ? (
          <Empty>
            <EmptyHeader>
              <EmptyMedia variant="icon">
                <Wallet aria-hidden="true" />
              </EmptyMedia>
              <EmptyTitle>Aún no hay movimientos en caja</EmptyTitle>
              <EmptyDescription>
                Cuando existan servicios cotizados, finalizados por cobrar o pagos registrados aparecerán aquí.
              </EmptyDescription>
            </EmptyHeader>
          </Empty>
        ) : (
          <TablaCaja />
        )}
      </div>

      <MovimientoCajaSheet />
    </section>
  );
}

export function ContabilidadPage() {
  return (
    <ContabilidadProvider>
      <ContenidoContabilidad />
    </ContabilidadProvider>
  );
}

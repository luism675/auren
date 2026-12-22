"use client";

import { Suspense } from "react";
import Link from "next/link";
import { Calendar, CalendarCheck, Plus, SearchX } from "lucide-react";
import { buttonVariants } from "@/shared/presentation/ui/button";
import { EstadoError } from "@/shared/presentation/ui/estado-error";
import { Paginacion } from "@/shared/presentation/ui/paginacion";
import { cn } from "@/shared/presentation/ui/utils";
import { BarraFiltrosCitas } from "../components/barra-filtros-citas";
import { CitasProvider, useCitas } from "../components/citas-provider";
import { DetalleCitaSheet } from "../components/detalle-cita-sheet";
import {
  CitasKpiSkeletons,
  ResumenKpisCitas,
} from "../components/resumen-kpis-citas";
import { TablaCitas, TablaCitasSkeleton } from "../components/tabla-citas";
import {
  ActionButton,
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "../components/ui-primitivos-citas";

function ContenidoCitas() {
  const {
    state: {
      soloHoy,
      hayFiltros,
      items,
      total,
      pagina,
      porPagina,
      resumen,
      isLoading,
      isFetching,
      isError,
      errorMensaje,
    },
    actions: { toggleSoloHoy, limpiarFiltros, setPagina, reintentar },
  } = useCitas();

  const subtitulo = isLoading
    ? "Consultando agenda operativa"
    : !isError && resumen
      ? hayFiltros
        ? `${total} ${total === 1 ? "cita coincide" : "citas coinciden"} con los filtros`
        : `${total.toLocaleString("es-CO")} ${total === 1 ? "cita registrada" : "citas registradas"}`
      : "Agenda operativa";

  return (
    <section className="flex min-h-0 flex-1 flex-col gap-4 md:h-full md:overflow-hidden">
      <header className="flex shrink-0 flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="min-w-0">
          <h1 className="text-2xl font-semibold tracking-[-0.02em] text-foreground sm:text-[28px]">
            Citas
          </h1>
          <p className="mt-0.5 text-sm text-muted-foreground tabular-nums">
            {subtitulo}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <ActionButton
            type="button"
            variant={soloHoy ? "secondary" : "outline"}
            aria-pressed={soloHoy}
            onClick={toggleSoloHoy}
            className={cn(
              soloHoy &&
                "border-primary/25 bg-highlight text-highlight-foreground hover:bg-highlight/90",
            )}
          >
            <CalendarCheck data-icon="inline-start" aria-hidden="true" />
            <span>Solo hoy</span>
          </ActionButton>

          <Link
            href="/citas/nueva"
            className={cn(
              buttonVariants({ variant: "primary" }),
              "gap-2 [&_svg]:size-4 [&_svg]:shrink-0",
            )}
          >
            <Plus aria-hidden="true" />
            <span>Nueva cita</span>
          </Link>
        </div>
      </header>

      {isLoading ? (
        <CitasKpiSkeletons />
      ) : !isError && resumen ? (
        <ResumenKpisCitas resumen={resumen} />
      ) : null}

      <BarraFiltrosCitas />

      <div
        className={cn(
          "flex min-h-0 flex-1 flex-col transition-opacity duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] md:overflow-hidden",
          isFetching && !isLoading && "opacity-65",
        )}
      >
        {isLoading || (!isError && items.length === 0 && total > 0) ? (
          <TablaCitasSkeleton />
        ) : isError ? (
          <EstadoError mensaje={errorMensaje} onReintentar={reintentar} />
        ) : items.length === 0 ? (
          hayFiltros ? (
            <Empty>
              <EmptyHeader>
                <EmptyMedia variant="icon">
                  <SearchX aria-hidden="true" />
                </EmptyMedia>
                <EmptyTitle>Sin citas con esos filtros</EmptyTitle>
                <EmptyDescription>
                  Ajusta la búsqueda, el estado o el técnico seleccionado.
                </EmptyDescription>
              </EmptyHeader>
              <EmptyContent>
                <ActionButton
                  type="button"
                  variant="outline"
                  onClick={limpiarFiltros}
                >
                  Limpiar filtros
                </ActionButton>
              </EmptyContent>
            </Empty>
          ) : (
            <Empty>
              <EmptyHeader>
                <EmptyMedia variant="icon">
                  <Calendar aria-hidden="true" />
                </EmptyMedia>
                <EmptyTitle>Aún no hay citas</EmptyTitle>
                <EmptyDescription>
                  Agenda la primera visita de fumigación para comenzar a
                  organizar el día.
                </EmptyDescription>
              </EmptyHeader>
              <EmptyContent>
                <Link
                  href="/citas/nueva"
                  className={cn(
                    buttonVariants({ variant: "primary" }),
                    "gap-2 [&_svg]:size-4 [&_svg]:shrink-0",
                  )}
                >
                  <Plus aria-hidden="true" />
                  <span>Nueva cita</span>
                </Link>
              </EmptyContent>
            </Empty>
          )
        ) : (
          <TablaCitas />
        )}
      </div>

      {!isLoading && !isError ? (
        <Paginacion
          pagina={pagina}
          porPagina={porPagina}
          total={total}
          onPaginaChange={setPagina}
          etiqueta="Paginación de citas"
        />
      ) : null}

      <DetalleCitaSheet />
    </section>
  );
}

function CitasPageFallback() {
  return (
    <div className="flex min-h-0 flex-1 flex-col gap-4">
      <div className="flex flex-col gap-1">
        <h1 className="text-2xl font-semibold tracking-[-0.02em] text-foreground sm:text-[28px]">
          Citas
        </h1>
        <p className="text-sm text-muted-foreground">
          Consultando agenda operativa
        </p>
      </div>
      <CitasKpiSkeletons />
      <TablaCitasSkeleton />
    </div>
  );
}

/** Agenda operativa de citas con KPIs, filtros y panel lateral de detalle. */
export function CitasPage() {
  return (
    <Suspense fallback={<CitasPageFallback />}>
      <CitasProvider>
        <ContenidoCitas />
      </CitasProvider>
    </Suspense>
  );
}

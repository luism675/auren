"use client";

import { Plus, SearchX, Wrench } from "lucide-react";
import { BarraFiltrosServicios } from "../components/barra-filtros-servicios";
import { CatalogoProvider, useCatalogo } from "../components/catalogo-provider";
import { DetalleServicioSheet } from "../components/detalle-servicio-sheet";
import { ModalCrearServicio } from "../components/modal-servicio";
import { ModalConfirmarEstadoServicio } from "../components/modales-detalle-servicio";
import {
  KpiCardsServiciosSkeleton,
  ResumenKpisServicios,
} from "../components/resumen-kpis-servicios";
import { TablaServicios, TablaServiciosSkeleton } from "../components/tabla-servicios";
import {
  ActionButton,
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "../components/ui-primitivos-servicios";
import { formatEntero } from "../lib/formato-servicios";
import { useSesionActual } from "@/modules/identity/ui";
import { EstadoError } from "@/shared/presentation/ui/estado-error";
import { cn } from "@/shared/presentation/ui/utils";

function ContenidoServicios() {
  const { data: sesion } = useSesionActual();
  const esAdmin = sesion?.usuario.rol === "ADMIN";

  const {
    state: {
      hayFiltros,
      serviciosResumen,
      itemsFiltrados,
      isLoadingResumen,
      isErrorResumen,
      isLoadingLista,
      isPlaceholderData,
      isErrorLista,
      errorMessage,
    },
    actions: { abrirCrear, limpiarFiltros, reintentar },
  } = useCatalogo();

  return (
    <section className="flex min-h-0 flex-1 flex-col gap-4 md:h-full md:overflow-hidden">
      <header className="flex shrink-0 flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="min-w-0">
          <h1 className="text-2xl font-semibold tracking-[-0.02em] text-foreground sm:text-[28px]">
            Servicios
          </h1>
          <p className="mt-0.5 text-sm text-muted-foreground tabular-nums">
            {!isLoadingResumen && !isErrorResumen && !isLoadingLista && !isErrorLista ? (
              hayFiltros ? (
                <>
                  <span className="font-medium text-foreground">
                    {formatEntero(itemsFiltrados.length)}
                  </span>{" "}
                  de {formatEntero(serviciosResumen.length)}{" "}
                  {serviciosResumen.length === 1 ? "servicio" : "servicios"}
                </>
              ) : (
                <>
                  <span className="font-medium text-foreground">
                    {formatEntero(serviciosResumen.length)}
                  </span>{" "}
                  {serviciosResumen.length === 1
                    ? "servicio en el catálogo"
                    : "servicios en el catálogo"}
                </>
              )
            ) : (
              "Catálogo de tratamientos, tarifas por m² y frecuencias de refuerzo"
            )}
          </p>
        </div>

        {esAdmin ? (
          <ActionButton type="button" onClick={abrirCrear} className="w-full sm:w-auto">
            <Plus data-icon="inline-start" aria-hidden="true" />
            <span>Crear servicio</span>
          </ActionButton>
        ) : null}
      </header>

      {isLoadingResumen ? (
        <KpiCardsServiciosSkeleton />
      ) : !isErrorResumen ? (
        <ResumenKpisServicios servicios={serviciosResumen} />
      ) : null}

      <BarraFiltrosServicios />

      <div
        className={cn(
          "flex min-h-0 flex-1 flex-col transition-opacity duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] md:overflow-hidden",
          isPlaceholderData && "opacity-65",
        )}
      >
        {isLoadingLista ? (
          <TablaServiciosSkeleton />
        ) : isErrorLista ? (
          <EstadoError mensaje={errorMessage} onReintentar={reintentar} />
        ) : itemsFiltrados.length === 0 && !hayFiltros ? (
          <Empty>
            <EmptyHeader>
              <EmptyMedia variant="icon">
                <Wrench aria-hidden="true" />
              </EmptyMedia>
              <EmptyTitle>Aún no hay servicios</EmptyTitle>
              <EmptyDescription>
                {esAdmin
                  ? "Crea tu primer servicio para definir tarifas por m² y frecuencias de refuerzo."
                  : "Aún no hay servicios en el catálogo. Solo un administrador puede crear servicios."}
              </EmptyDescription>
            </EmptyHeader>
            {esAdmin ? (
              <EmptyContent>
                <ActionButton type="button" onClick={abrirCrear}>
                  <Plus data-icon="inline-start" aria-hidden="true" />
                  <span>Crear servicio</span>
                </ActionButton>
              </EmptyContent>
            ) : null}
          </Empty>
        ) : itemsFiltrados.length === 0 ? (
          <Empty>
            <EmptyHeader>
              <EmptyMedia variant="icon">
                <SearchX aria-hidden="true" />
              </EmptyMedia>
              <EmptyTitle>Sin coincidencias</EmptyTitle>
              <EmptyDescription>
                Prueba cambiando los términos de búsqueda o quitando los filtros.
              </EmptyDescription>
            </EmptyHeader>
            <EmptyContent>
              <ActionButton type="button" variant="outline" onClick={limpiarFiltros}>
                Limpiar filtros
              </ActionButton>
            </EmptyContent>
          </Empty>
        ) : (
          <TablaServicios />
        )}
      </div>

      <DetalleServicioSheet esAdmin={esAdmin} />
      {esAdmin ? (
        <>
          <ModalCrearServicio />
          <ModalConfirmarEstadoServicio />
        </>
      ) : null}
    </section>
  );
}

export function ServiciosPage() {
  return (
    <CatalogoProvider>
      <ContenidoServicios />
    </CatalogoProvider>
  );
}

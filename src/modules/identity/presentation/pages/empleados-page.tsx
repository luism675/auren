"use client";

import { SearchX, UserPlus, Users } from "lucide-react";
import { BarraFiltrosEmpleados } from "../components/barra-filtros-empleados";
import { DetalleEmpleadoSheet } from "../components/detalle-empleado-sheet";
import { EmpleadosProvider, useEmpleados } from "../components/empleados-provider";
import {
  ModalConfirmarEstadoEmpleado,
  ModalCrearEmpleado,
} from "../components/modal-empleado";
import { ModalEliminarEmpleado } from "../components/modal-eliminar-empleado";
import {
  KpiCardsEmpleadosSkeleton,
  ResumenKpisEmpleados,
} from "../components/resumen-kpis-empleados";
import { TablaEmpleados, TablaEmpleadosSkeleton } from "../components/tabla-empleados";
import {
  ActionButton,
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "../components/ui-primitivos-empleados";
import { formatEntero } from "../lib/formato-empleado";
import { EstadoError } from "@/shared/presentation/ui/estado-error";
import { cn } from "@/shared/presentation/ui/utils";

function ContenidoEmpleados() {
  const {
    state: {
      hayFiltros,
      usuariosResumen,
      itemsFiltrados,
      isLoadingResumen,
      isErrorResumen,
      isLoadingLista,
      isPlaceholderData,
      isErrorLista,
      errorMessage,
    },
    actions: { abrirCrear, limpiarFiltros, reintentar },
  } = useEmpleados();

  return (
    <section className="flex min-h-0 flex-1 flex-col gap-4 md:h-full md:overflow-hidden">
      <header className="flex shrink-0 flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="min-w-0">
          <h1 className="text-2xl font-semibold tracking-[-0.02em] text-foreground sm:text-[28px]">
            Empleados
          </h1>
          <p className="mt-0.5 text-sm text-muted-foreground tabular-nums">
            {!isLoadingResumen && !isErrorResumen && !isLoadingLista && !isErrorLista ? (
              hayFiltros ? (
                <>
                  <span className="font-medium text-foreground">
                    {formatEntero(itemsFiltrados.length)}
                  </span>{" "}
                  de {formatEntero(usuariosResumen.length)}{" "}
                  {usuariosResumen.length === 1 ? "empleado" : "empleados"}
                </>
              ) : (
                <>
                  <span className="font-medium text-foreground">
                    {formatEntero(usuariosResumen.length)}
                  </span>{" "}
                  {usuariosResumen.length === 1 ? "empleado registrado" : "empleados registrados"}
                </>
              )
            ) : (
              "Administradores, asesores y operarios en campo"
            )}
          </p>
        </div>

        <ActionButton type="button" onClick={abrirCrear} className="w-full sm:w-auto">
          <UserPlus data-icon="inline-start" aria-hidden="true" />
          <span>Crear empleado</span>
        </ActionButton>
      </header>

      {isLoadingResumen ? (
        <KpiCardsEmpleadosSkeleton />
      ) : !isErrorResumen ? (
        <ResumenKpisEmpleados usuarios={usuariosResumen} />
      ) : null}

      <BarraFiltrosEmpleados />

      <div
        className={cn(
          "flex min-h-0 flex-1 flex-col transition-opacity duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] md:overflow-hidden",
          isPlaceholderData && "opacity-65",
        )}
      >
        {isLoadingLista ? (
          <TablaEmpleadosSkeleton />
        ) : isErrorLista ? (
          <EstadoError mensaje={errorMessage} onReintentar={reintentar} />
        ) : itemsFiltrados.length === 0 && !hayFiltros ? (
          <Empty>
            <EmptyHeader>
              <EmptyMedia variant="icon">
                <Users aria-hidden="true" />
              </EmptyMedia>
              <EmptyTitle>Aún no hay empleados</EmptyTitle>
              <EmptyDescription>
                Crea el primer administrador, asesor u operario para organizar el equipo.
              </EmptyDescription>
            </EmptyHeader>
            <EmptyContent>
              <ActionButton type="button" onClick={abrirCrear}>
                <UserPlus data-icon="inline-start" aria-hidden="true" />
                <span>Crear empleado</span>
              </ActionButton>
            </EmptyContent>
          </Empty>
        ) : itemsFiltrados.length === 0 && hayFiltros ? (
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
          <TablaEmpleados />
        )}
      </div>

      <DetalleEmpleadoSheet />
      <ModalCrearEmpleado />
      <ModalConfirmarEstadoEmpleado />
      <ModalEliminarEmpleado />
    </section>
  );
}

export function EmpleadosPage() {
  return (
    <EmpleadosProvider>
      <ContenidoEmpleados />
    </EmpleadosProvider>
  );
}

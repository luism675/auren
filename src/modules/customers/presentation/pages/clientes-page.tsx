"use client";

import { Suspense } from "react";
import Link from "next/link";
import { Plus, SearchX, Users } from "lucide-react";
import { buttonVariants } from "@/shared/presentation/ui/button";
import { EstadoError } from "@/shared/presentation/ui/estado-error";
import { cn } from "@/shared/presentation/ui/utils";
import { BarraFiltrosClientes } from "../components/barra-filtros-clientes";
import {
  ClientesProvider,
  useClientesContext,
} from "../components/clientes-provider";
import { DetalleClienteSheet } from "../components/detalle-cliente-sheet";
import {
  KpiCardsSkeleton,
  ResumenKpisClientes,
} from "../components/resumen-kpis-clientes";
import { TablaClientes } from "../components/tabla-clientes";
import { TablaClientesSkeleton } from "../components/tabla-clientes-skeleton";
import {
  ActionButton,
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "../components/ui-primitivos-clientes";

function ClientesPageContenido() {
  const { state, actions } = useClientesContext();

  const mensajeError =
    state.error instanceof Error
      ? state.error.message
      : "No fue posible cargar el directorio de clientes.";

  return (
    <section className="mx-auto flex min-h-0 w-full max-w-6xl flex-1 flex-col gap-5 md:h-full md:overflow-hidden">
      <header className="flex shrink-0 flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-col gap-1">
          <h1 className="text-2xl font-semibold tracking-tight text-foreground">
            Clientes
          </h1>
          <p className="text-sm text-muted-foreground">
            Directorio de clientes, sedes registradas y autorización Ley 1581.
          </p>
        </div>

        <Link
          href="/clientes/nuevo"
          className={cn(
            buttonVariants({ variant: "primary" }),
            "self-start gap-2 [&_svg]:size-4 [&_svg]:shrink-0 sm:self-auto"
          )}
        >
          <Plus aria-hidden="true" />
          <span>Nuevo cliente</span>
        </Link>
      </header>

      {state.isLoading || !state.resumen ? (
        <KpiCardsSkeleton />
      ) : (
        <ResumenKpisClientes resumen={state.resumen} />
      )}

      <BarraFiltrosClientes />

      {state.isLoading ? (
        <TablaClientesSkeleton />
      ) : state.isError ? (
        <EstadoError
          mensaje={mensajeError}
          onReintentar={actions.recargar}
        />
      ) : state.clientes.length === 0 ? (
        <Empty>
          <EmptyHeader>
            <EmptyMedia variant="icon">
              {state.hayFiltrosActivos ? (
                <SearchX aria-hidden="true" />
              ) : (
                <Users aria-hidden="true" />
              )}
            </EmptyMedia>
            <EmptyTitle>
              {state.hayFiltrosActivos
                ? "Sin resultados para estos filtros"
                : "Aún no tienes clientes registrados"}
            </EmptyTitle>
            <EmptyDescription>
              {state.hayFiltrosActivos
                ? "Prueba ajustando la búsqueda, el tipo de cliente o la ubicación seleccionada."
                : "Crea tu primer cliente para registrar sus sedes y empezar a programar servicios."}
            </EmptyDescription>
          </EmptyHeader>
          <EmptyContent>
            {state.hayFiltrosActivos ? (
              <ActionButton
                type="button"
                variant="outline"
                onClick={actions.limpiarFiltros}
              >
                Limpiar filtros
              </ActionButton>
            ) : (
              <Link
                href="/clientes/nuevo"
                className={cn(
                  buttonVariants({ variant: "primary" }),
                  "gap-2 [&_svg]:size-4 [&_svg]:shrink-0"
                )}
              >
                <Plus aria-hidden="true" />
                <span>Registrar primer cliente</span>
              </Link>
            )}
          </EmptyContent>
        </Empty>
      ) : (
        <div
          className={cn(
            "flex min-h-0 flex-1 flex-col transition-opacity duration-150",
            state.isFetching && "opacity-75"
          )}
        >
          <TablaClientes />
        </div>
      )}

      <DetalleClienteSheet />
    </section>
  );
}

function ClientesPageFallback() {
  return (
    <div className="mx-auto flex w-full max-w-6xl flex-col gap-6">
      <div className="flex flex-col gap-1">
        <h1 className="text-2xl font-semibold tracking-tight text-foreground">
          Clientes
        </h1>
        <p className="text-sm text-muted-foreground">
          Directorio de clientes, sedes registradas y autorización Ley 1581.
        </p>
      </div>
      <KpiCardsSkeleton />
      <TablaClientesSkeleton />
    </div>
  );
}

/** Directorio de clientes con filtros, resumen Ley 1581 y detalle lateral. */
export function ClientesPage() {
  return (
    <Suspense fallback={<ClientesPageFallback />}>
      <ClientesProvider>
        <ClientesPageContenido />
      </ClientesProvider>
    </Suspense>
  );
}

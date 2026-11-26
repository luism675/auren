"use client";

import { useEffect, useId, useState } from "react";
import { Plus, Search, SearchX, ShieldCheck, Wrench, X } from "lucide-react";
import type { FiltrosServicios, ServicioDto } from "../../contracts";
import { useServicios } from "../hooks/use-servicios";
import { ModalCrearServicio } from "../components/modal-servicio";
import { ModalConfirmarEstadoServicio } from "../components/modales-detalle-servicio";
import {
  KpiCardsServiciosSkeleton,
  ResumenKpisServicios,
} from "../components/resumen-kpis-servicios";
import { TablaServicios, TablaServiciosSkeleton } from "../components/tabla-servicios";
import { ApiError } from "@/shared/presentation/api-client";
import { Button } from "@/shared/presentation/ui/button";
import { EstadoError } from "@/shared/presentation/ui/estado-error";
import { EstadoVacio } from "@/shared/presentation/ui/estado-vacio";
import { GrupoPills } from "@/shared/presentation/ui/grupo-pills";
import { Input } from "@/shared/presentation/ui/input";
import { cn } from "@/shared/presentation/ui/utils";

type FiltroEstado = NonNullable<FiltrosServicios["estado"]>;

const OPCIONES_ESTADO: ReadonlyArray<{ value: FiltroEstado; label: string }> = [
  { value: "TODOS", label: "Todos" },
  { value: "ACTIVOS", label: "Activos" },
  { value: "INACTIVOS", label: "Inactivos" },
];

export function ServiciosPage() {
  const searchId = useId();
  const [busqueda, setBusqueda] = useState("");
  const [busquedaDebounced, setBusquedaDebounced] = useState("");
  const [estado, setEstado] = useState<FiltroEstado>("TODOS");
  const [soloCertificado, setSoloCertificado] = useState(false);
  const [crearAbierto, setCrearAbierto] = useState(false);
  const [servicioEstado, setServicioEstado] = useState<ServicioDto | null>(null);

  useEffect(() => {
    const timer = setTimeout(() => setBusquedaDebounced(busqueda), 200);
    return () => clearTimeout(timer);
  }, [busqueda]);

  const filtros: FiltrosServicios = {};
  if (busquedaDebounced.trim()) filtros.q = busquedaDebounced.trim();
  if (estado !== "TODOS") filtros.estado = estado;
  if (soloCertificado) filtros.soloCertificado = true;

  const resumenQuery = useServicios({});
  const listaQuery = useServicios(filtros);

  const todos = resumenQuery.data ?? [];
  const items = listaQuery.data ?? [];
  const total = todos.length;
  const hayFiltros = busqueda.trim().length > 0 || estado !== "TODOS" || soloCertificado;
  const hayFiltrosAplicados = Boolean(filtros.q) || estado !== "TODOS" || soloCertificado;
  const hayModalAbierto = crearAbierto || servicioEstado !== null;

  const errorActual = listaQuery.error ?? resumenQuery.error;
  const errorMessage =
    errorActual instanceof ApiError
      ? errorActual.message
      : "No pudimos cargar el catálogo de servicios. Revisa tu conexión e intenta de nuevo.";

  function limpiarFiltros() {
    setBusqueda("");
    setBusquedaDebounced("");
    setEstado("TODOS");
    setSoloCertificado(false);
  }

  return (
    <section className="flex min-h-0 flex-1 flex-col gap-4 md:h-full md:overflow-hidden">
      <div className="flex shrink-0 flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="min-w-0">
          <h1 className="text-2xl font-semibold tracking-[-0.02em] text-foreground sm:text-[28px]">
            Servicios
          </h1>
          <p className="mt-0.5 text-sm text-muted-foreground">
            {resumenQuery.data && listaQuery.data ? (
              hayFiltrosAplicados ? (
                <>
                  <span className="font-medium text-foreground tabular-nums">{items.length}</span> de{" "}
                  <span className="tabular-nums">{total}</span>{" "}
                  {total === 1 ? "servicio" : "servicios"}
                </>
              ) : (
                <>
                  <span className="font-medium text-foreground tabular-nums">{total}</span>{" "}
                  {total === 1 ? "servicio en el catálogo" : "servicios en el catálogo"}
                </>
              )
            ) : (
              "Catálogo de tratamientos, tarifas por m² y frecuencias de refuerzo"
            )}
          </p>
        </div>

        <Button type="button" onClick={() => setCrearAbierto(true)} className="w-full sm:w-auto">
          <Plus className="size-4 shrink-0" aria-hidden="true" />
          <span>Crear servicio</span>
        </Button>
      </div>

      {resumenQuery.isLoading ? (
        <KpiCardsServiciosSkeleton />
      ) : !resumenQuery.isError ? (
        <ResumenKpisServicios servicios={todos} />
      ) : null}

      <div className="flex shrink-0 flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="relative flex-1">
          <label htmlFor={searchId} className="sr-only">
            Buscar servicios
          </label>
          <Search
            className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground"
            aria-hidden="true"
          />
          <Input
            id={searchId}
            type="text"
            inputMode="search"
            value={busqueda}
            onChange={(event) => setBusqueda(event.target.value)}
            placeholder="Buscar por nombre o descripción..."
            className={cn("pl-10", busqueda ? "pr-9" : "")}
          />
          {busqueda ? (
            <button
              type="button"
              aria-label="Limpiar búsqueda"
              onClick={() => {
                setBusqueda("");
                setBusquedaDebounced("");
              }}
              className="absolute top-1/2 right-2.5 -translate-y-1/2 cursor-pointer rounded-lg p-1 text-muted-foreground transition-[opacity,transform,background-color,color] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] starting:scale-95 starting:opacity-0 motion-reduce:starting:scale-100 active:scale-[0.97] [@media(hover:hover)_and_(pointer:fine)]:hover:bg-surface-subtle [@media(hover:hover)_and_(pointer:fine)]:hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <X className="size-3.5" aria-hidden="true" />
            </button>
          ) : null}
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <GrupoPills
            label="Filtrar por estado"
            opciones={OPCIONES_ESTADO}
            valor={estado}
            onChange={setEstado}
          />

          <button
            type="button"
            aria-pressed={soloCertificado}
            onClick={() => setSoloCertificado((prev) => !prev)}
            className={cn(
              "inline-flex h-10 cursor-pointer items-center gap-2 rounded-xl border px-3.5 text-xs font-medium select-none",
              "transition-[background-color,border-color,color,transform] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)]",
              "active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
              soloCertificado
                ? "border-primary bg-primary text-primary-foreground"
                : "border-border bg-card text-muted-foreground [@media(hover:hover)_and_(pointer:fine)]:hover:bg-surface-subtle [@media(hover:hover)_and_(pointer:fine)]:hover:text-foreground",
            )}
          >
            <ShieldCheck className="size-3.5 shrink-0" aria-hidden="true" />
            <span>Solo con certificado</span>
          </button>
        </div>
      </div>

      <div
        className={cn(
          "flex min-h-0 flex-1 flex-col overflow-hidden transition-opacity duration-150 ease-[cubic-bezier(0.23,1,0.32,1)]",
          listaQuery.isPlaceholderData && "opacity-65",
        )}
      >
        {listaQuery.isLoading ? (
          <TablaServiciosSkeleton />
        ) : listaQuery.isError ? (
          <EstadoError
            mensaje={errorMessage}
            onReintentar={() => {
              void listaQuery.refetch();
              if (resumenQuery.isError) void resumenQuery.refetch();
            }}
          />
        ) : items.length === 0 && !hayFiltros && !hayFiltrosAplicados ? (
          <EstadoVacio
            icon={<Wrench className="size-5" aria-hidden="true" />}
            titulo="Aún no hay servicios"
            descripcion="Crea tu primer servicio para definir tarifas por m² y frecuencias de refuerzo."
            accion={
              <Button type="button" onClick={() => setCrearAbierto(true)}>
                <Plus className="size-4 shrink-0" aria-hidden="true" />
                <span>Crear servicio</span>
              </Button>
            }
          />
        ) : items.length === 0 ? (
          <EstadoVacio
            icon={<SearchX className="size-5" aria-hidden="true" />}
            titulo="Sin coincidencias"
            descripcion="Prueba cambiando los términos de búsqueda o quitando los filtros."
            accion={
              <Button type="button" variant="outline" onClick={limpiarFiltros}>
                Limpiar filtros
              </Button>
            }
          />
        ) : (
          <TablaServicios
            items={items}
            hayModalAbierto={hayModalAbierto}
            onToggleActivo={(s) => setServicioEstado(s)}
          />
        )}
      </div>

      <ModalCrearServicio open={crearAbierto} onClose={() => setCrearAbierto(false)} />
      <ModalConfirmarEstadoServicio
        servicio={servicioEstado}
        onClose={() => setServicioEstado(null)}
      />
    </section>
  );
}

"use client";

import { useEffect, useId, useMemo, useState } from "react";
import Link from "next/link";
import { Calendar, CalendarCheck, Plus, Search, X } from "lucide-react";
import { ESTADOS_ORDEN, type EstadoOrden, type FiltrosOrdenes } from "../../contracts";
import { useOrdenes, useTecnicosActivos } from "../hooks/use-ordenes";
import { TablaCitas, TablaCitasSkeleton } from "../components/tabla-citas";
import { formatCop } from "@/shared/presentation/format";
import { Button, buttonVariants } from "@/shared/presentation/ui/button";
import { Card, CardContent } from "@/shared/presentation/ui/card";
import { EstadoError } from "@/shared/presentation/ui/estado-error";
import { EstadoVacio } from "@/shared/presentation/ui/estado-vacio";
import { Input } from "@/shared/presentation/ui/input";
import { Select } from "@/shared/presentation/ui/select";
import { Skeleton } from "@/shared/presentation/ui/skeleton";
import { cn } from "@/shared/presentation/ui/utils";

const ESTADO_LABEL: Record<EstadoOrden, string> = {
  POR_CONFIRMAR: "Por confirmar",
  CONFIRMADA: "Confirmada",
  EN_EJECUCION: "En ejecución",
  COMPLETADA: "Completada",
  REPROGRAMADA: "Reprogramada",
  CANCELADA: "Cancelada",
};

const FILTROS_ESTADO: ReadonlyArray<{ value: EstadoOrden | "TODOS"; label: string }> = [
  { value: "TODOS", label: "Todos" },
  ...ESTADOS_ORDEN.map((estado) => ({ value: estado, label: ESTADO_LABEL[estado] })),
];

function CitasKpiSkeletons() {
  return (
    <div className="grid shrink-0 gap-4 sm:grid-cols-2 xl:grid-cols-4" aria-hidden="true">
      {[0, 1, 2, 3].map((idx) => (
        <Card key={idx}>
          <CardContent className="p-5 sm:p-5">
            <Skeleton className="h-3.5 w-24" />
            <Skeleton className="mt-2.5 h-8 w-20" />
          </CardContent>
        </Card>
      ))}
    </div>
  );
}

export function CitasPage() {
  const searchInputId = useId();
  const tecnicoSelectId = useId();
  const [busqueda, setBusqueda] = useState("");
  const [busquedaDebounced, setBusquedaDebounced] = useState("");
  const [estado, setEstado] = useState<EstadoOrden | "TODOS">("TODOS");
  const [tecnicoId, setTecnicoId] = useState("");
  const [soloHoy, setSoloHoy] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setBusquedaDebounced(busqueda), 200);
    return () => clearTimeout(timer);
  }, [busqueda]);

  const filtros = useMemo<FiltrosOrdenes>(
    () => ({
      q: busquedaDebounced.trim() || undefined,
      estado,
      tecnicoId: tecnicoId || undefined,
      soloHoy,
    }),
    [busquedaDebounced, estado, tecnicoId, soloHoy],
  );

  const hayFiltros = Boolean(
    filtros.q ||
      (filtros.estado && filtros.estado !== "TODOS") ||
      filtros.tecnicoId ||
      filtros.soloHoy,
  );

  const { data, isLoading, isError, error, refetch } = useOrdenes(filtros);
  const { data: tecnicos = [] } = useTecnicosActivos();

  function limpiarFiltros() {
    setBusqueda("");
    setBusquedaDebounced("");
    setEstado("TODOS");
    setTecnicoId("");
    setSoloHoy(false);
  }

  const subtitulo = isLoading
    ? "Consultando agenda operativa"
    : !isError && data
      ? hayFiltros
        ? `${data.total} ${data.total === 1 ? "cita coincide" : "citas coinciden"} con los filtros`
        : `${data.total} ${data.total === 1 ? "cita registrada" : "citas registradas"}`
      : "Agenda operativa";

  const errorMensaje =
    error instanceof Error && error.message
      ? error.message
      : "Revisa tu conexión e intenta de nuevo.";

  return (
    <div className="flex min-h-0 flex-1 flex-col gap-4 md:h-full md:overflow-hidden">
      <div className="flex shrink-0 flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-[-0.02em] text-foreground sm:text-[28px]">
            Citas
          </h1>
          <p className="mt-0.5 text-sm text-muted-foreground tabular-nums">{subtitulo}</p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            aria-pressed={soloHoy}
            onClick={() => setSoloHoy((prev) => !prev)}
            className={cn(
              "inline-flex h-10 cursor-pointer items-center gap-2 rounded-full border px-3.5 text-sm font-medium",
              "transition-[background-color,border-color,color,transform] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)]",
              "active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
              soloHoy
                ? "border-primary/25 bg-highlight text-highlight-foreground"
                : "border-input bg-card text-foreground hover:bg-surface-subtle",
            )}
          >
            <CalendarCheck className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>Solo hoy</span>
          </button>

          <Link href="/citas/nueva" className={buttonVariants({ variant: "primary" })}>
            <Plus className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>Nueva cita</span>
          </Link>
        </div>
      </div>

      {isLoading ? (
        <CitasKpiSkeletons />
      ) : !isError && data ? (
        <section aria-label="Resumen de citas" className="grid shrink-0 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {[
            { etiqueta: "Citas de hoy", valor: data.resumen.hoy },
            { etiqueta: "Confirmadas", valor: data.resumen.confirmadas },
            { etiqueta: "En ejecución", valor: data.resumen.enEjecucion },
            { etiqueta: "Valor cotizado", valor: formatCop(data.resumen.valorCotizadoTotal) },
          ].map((kpi) => (
            <Card key={kpi.etiqueta}>
              <CardContent className="p-5 sm:p-5">
                <p className="text-xs font-medium text-muted-foreground">{kpi.etiqueta}</p>
                <p className="mt-2 text-2xl font-semibold tracking-[-0.02em] tabular-nums text-foreground sm:text-[28px]">
                  {kpi.valor}
                </p>
              </CardContent>
            </Card>
          ))}
        </section>
      ) : null}

      <section aria-label="Filtros de citas" className="shrink-0 space-y-3">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <div className="relative flex-1">
            <label htmlFor={searchInputId} className="sr-only">Buscar citas</label>
            <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
            <Input
              id={searchInputId}
              value={busqueda}
              onChange={(e) => setBusqueda(e.target.value)}
              placeholder="Buscar por #número, cliente, dirección o servicio..."
              className={cn("pl-10", busqueda ? "pr-10" : "")}
            />
            {busqueda ? (
              <button
                type="button"
                aria-label="Limpiar búsqueda"
                onClick={() => {
                  setBusqueda("");
                  setBusquedaDebounced("");
                }}
                className="absolute top-1/2 right-1.5 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-lg text-muted-foreground transition-colors duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] hover:bg-surface-subtle hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <X className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            ) : null}
          </div>

          <div className="w-full sm:w-56">
            <label htmlFor={tecnicoSelectId} className="sr-only">Filtrar por técnico</label>
            <Select id={tecnicoSelectId} value={tecnicoId} onChange={(e) => setTecnicoId(e.target.value)}>
              <option value="">Todos los técnicos</option>
              <option value="SIN_ASIGNAR">Sin asignar</option>
              {tecnicos.map((tecnico) => (
                <option key={tecnico.id} value={tecnico.id}>
                  {`${tecnico.nombre} ${tecnico.apellido}`.trim()}
                </option>
              ))}
            </Select>
          </div>
        </div>

        <div role="group" aria-label="Filtrar por estado" className="flex flex-wrap items-center gap-1.5">
          {FILTROS_ESTADO.map((opcion) => {
            const activo = estado === opcion.value;
            return (
              <button
                key={opcion.value}
                type="button"
                aria-pressed={activo}
                onClick={() => setEstado(opcion.value)}
                className={cn(
                  "inline-flex h-8 cursor-pointer items-center rounded-full border px-3 text-xs font-medium",
                  "transition-[background-color,border-color,color,transform] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)]",
                  "active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                  activo
                    ? "border-primary bg-primary text-primary-foreground"
                    : "border-border bg-card text-muted-foreground hover:bg-surface-subtle hover:text-foreground",
                )}
              >
                {opcion.label}
              </button>
            );
          })}
        </div>
      </section>

      <div className="flex min-h-0 flex-1 flex-col overflow-hidden">
        {isLoading ? (
          <TablaCitasSkeleton />
        ) : isError ? (
          <EstadoError mensaje={errorMensaje} onReintentar={() => void refetch()} />
        ) : data && data.items.length === 0 ? (
          hayFiltros ? (
            <EstadoVacio
              icon={<Search className="h-5 w-5" aria-hidden="true" />}
              titulo="Sin citas con esos filtros"
              descripcion="Ajusta la búsqueda, el estado o el técnico seleccionado."
              accion={<Button variant="outline" onClick={limpiarFiltros}>Limpiar filtros</Button>}
            />
          ) : (
            <EstadoVacio
              icon={<Calendar className="h-5 w-5" aria-hidden="true" />}
              titulo="Aún no hay citas"
              descripcion="Agenda la primera visita de fumigación para comenzar a organizar el día."
              accion={
                <Link href="/citas/nueva" className={buttonVariants({ variant: "primary" })}>
                  <Plus className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>Nueva cita</span>
                </Link>
              }
            />
          )
        ) : data ? (
          <TablaCitas items={data.items} />
        ) : null}
      </div>
    </div>
  );
}

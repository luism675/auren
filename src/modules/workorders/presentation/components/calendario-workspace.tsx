"use client";

import { useId } from "react";
import Link from "next/link";
import { Calendar, ChevronLeft, ChevronRight, Clock, Plus } from "lucide-react";
import type { EstadoOrden } from "../../contracts";
import { CalendarioRoot, useCalendarioContext, type VistaCalendario } from "./calendario-context";
import { CalendarioGrid, CalendarioSkeleton, ESTADO_META } from "./calendario-grid";
import { ModalDetalleCita } from "./modal-detalle-cita";
import { Button, buttonVariants } from "@/shared/presentation/ui/button";
import { EstadoError } from "@/shared/presentation/ui/estado-error";
import { EstadoVacio } from "@/shared/presentation/ui/estado-vacio";
import { GrupoPills, type OpcionPill } from "@/shared/presentation/ui/grupo-pills";
import { Select } from "@/shared/presentation/ui/select";
import { cn } from "@/shared/presentation/ui/utils";

export type { VistaCalendario };

const ESTADOS_LEYENDA: readonly EstadoOrden[] = [
  "POR_CONFIRMAR",
  "CONFIRMADA",
  "EN_EJECUCION",
  "COMPLETADA",
  "REPROGRAMADA",
  "CANCELADA",
];

const VISTAS_OPCIONES: ReadonlyArray<OpcionPill<VistaCalendario>> = [
  { value: "semana", label: "Semana" },
  { value: "mes", label: "Mes" },
];

const enteroFmt = new Intl.NumberFormat("es-CO", { maximumFractionDigits: 0 });

function formatSinProgramarLabel(count: number): string {
  const n = enteroFmt.format(count);
  return count === 1 ? `${n} cita sin programar` : `${n} citas sin programar`;
}

function CalendarioHeader() {
  return (
    <header className="flex shrink-0 flex-wrap items-center justify-between gap-3">
      <div className="min-w-0">
        <h1 className="text-2xl font-semibold tracking-[-0.02em] text-foreground sm:text-[28px]">
          Calendario
        </h1>
      </div>
      <Link href="/citas/nueva" className={buttonVariants({ variant: "primary" })}>
        <Plus data-icon="inline-start" aria-hidden="true" />
        <span>Nueva cita</span>
      </Link>
    </header>
  );
}

function CalendarioToolbar() {
  const tecnicoSelectId = useId();
  const { state, actions } = useCalendarioContext();

  return (
    <section
      aria-label="Controles del calendario"
      className="flex shrink-0 flex-col gap-3 lg:flex-row lg:items-center lg:justify-between"
    >
      <div className="flex flex-wrap items-center gap-3">
        <div className="inline-flex items-center gap-1 rounded-xl border border-input bg-card p-1">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => actions.moverPeriodo(-1)}
            aria-label={state.vista === "semana" ? "Semana anterior" : "Mes anterior"}
            className="size-8 rounded-lg"
          >
            <ChevronLeft className="size-4" aria-hidden="true" />
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={actions.irAHoy}
            className="h-8 rounded-lg px-2.5"
          >
            Hoy
          </Button>
          <Button
            variant="ghost"
            size="icon"
            onClick={() => actions.moverPeriodo(1)}
            aria-label={state.vista === "semana" ? "Semana siguiente" : "Mes siguiente"}
            className="size-8 rounded-lg"
          >
            <ChevronRight className="size-4" aria-hidden="true" />
          </Button>
        </div>

        <h2 className="text-base font-semibold tracking-[-0.01em] text-foreground tabular-nums sm:text-lg">
          {state.periodoLabel}
        </h2>
      </div>

      <div className="flex flex-wrap items-center gap-2.5">
        <GrupoPills
          label="Vista del calendario"
          opciones={VISTAS_OPCIONES}
          valor={state.vista}
          onChange={actions.setVista}
        />

        <div className="w-full sm:w-56">
          <label htmlFor={tecnicoSelectId} className="sr-only">
            Filtrar por técnico
          </label>
          <Select
            id={tecnicoSelectId}
            value={state.tecnicoId}
            onChange={(e) => actions.setTecnicoId(e.target.value)}
          >
            <option value="">Todos los técnicos</option>
            <option value="SIN_ASIGNAR">Sin asignar</option>
            {state.tecnicos.map((tecnico) => (
              <option key={tecnico.id} value={tecnico.id}>
                {`${tecnico.nombre} ${tecnico.apellido}`.trim()}
              </option>
            ))}
          </Select>
        </div>
      </div>
    </section>
  );
}

function CalendarioLeyenda() {
  const { state, actions } = useCalendarioContext();

  return (
    <div className="flex shrink-0 flex-wrap items-center justify-between gap-2.5">
      <div
        role="group"
        aria-label="Filtrar por estado de cita"
        className="flex flex-wrap items-center gap-1.5"
      >
        {ESTADOS_LEYENDA.map((estado) => {
          const meta = ESTADO_META[estado];
          const activo = state.estadoFiltro === estado;
          return (
            <button
              key={estado}
              type="button"
              aria-pressed={activo}
              onClick={() => actions.toggleEstadoFiltro(estado)}
              className={cn(
                "inline-flex cursor-pointer items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-medium",
                "transition-[background-color,border-color,color] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)]",
                "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                activo
                  ? "border-primary bg-primary text-primary-foreground"
                  : "border-border bg-card text-muted-foreground hover:bg-surface-subtle hover:text-foreground",
              )}
            >
              <span
                className={cn(
                  "size-2 shrink-0 rounded-full",
                  activo ? "bg-highlight" : meta.dotClass,
                )}
                aria-hidden="true"
              />
              <span>{meta.label}</span>
            </button>
          );
        })}
      </div>

      {!state.isLoading && !state.isError && state.sinProgramarCount > 0 ? (
        <Link
          href="/citas"
          className="inline-flex items-center gap-1.5 rounded-full border border-border bg-card px-3 py-1 text-xs font-medium text-foreground transition-[background-color,border-color] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] hover:bg-surface-subtle focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <Clock className="size-3.5 shrink-0 text-warning" aria-hidden="true" />
          <span className="tabular-nums">{formatSinProgramarLabel(state.sinProgramarCount)}</span>
        </Link>
      ) : null}
    </div>
  );
}

function CalendarioContenido() {
  const { state, actions } = useCalendarioContext();
  const hayFiltrosActivos = Boolean(state.tecnicoId || state.estadoFiltro);

  if (state.isLoading) {
    return (
      <div className="flex min-h-0 flex-1 flex-col overflow-hidden">
        <CalendarioSkeleton vista={state.vista} />
      </div>
    );
  }

  if (state.isError) {
    return (
      <div className="flex min-h-0 flex-1 flex-col overflow-hidden">
        <EstadoError mensaje={state.errorMensaje} onReintentar={actions.reintentar} />
      </div>
    );
  }

  if (state.ordenesFiltradas.length === 0) {
    return (
      <div className="flex min-h-0 flex-1 flex-col overflow-hidden">
        {hayFiltrosActivos ? (
          <EstadoVacio
            icon={<Calendar className="size-5" aria-hidden="true" />}
            titulo="Sin citas con estos filtros"
            descripcion="No hay citas registradas para el técnico o estado seleccionado. Limpia los filtros para ver toda la agenda."
            accion={
              <Button variant="outline" onClick={actions.limpiarFiltros}>
                Limpiar filtros
              </Button>
            }
          />
        ) : (
          <EstadoVacio
            icon={<Calendar className="size-5" aria-hidden="true" />}
            titulo="Aún no hay citas"
            descripcion="Agenda la primera visita de fumigación para comenzar a organizar el calendario."
            accion={
              <Link href="/citas/nueva" className={buttonVariants({ variant: "primary" })}>
                <Plus data-icon="inline-start" aria-hidden="true" />
                <span>Nueva cita</span>
              </Link>
            }
          />
        )}
      </div>
    );
  }

  return (
    <div className="flex min-h-0 flex-1 flex-col overflow-hidden">
      <CalendarioGrid
        vista={state.vista}
        fechaReferencia={state.fechaReferencia}
        ordenes={state.ordenesFiltradas}
        onSelectOrden={actions.setOrdenSeleccionada}
      />
    </div>
  );
}

function CalendarioModal() {
  const { state, actions } = useCalendarioContext();
  return (
    <ModalDetalleCita
      orden={state.ordenSeleccionada}
      onClose={() => actions.setOrdenSeleccionada(null)}
    />
  );
}

export const Calendario = {
  Root: CalendarioRoot,
  Header: CalendarioHeader,
  Toolbar: CalendarioToolbar,
  Leyenda: CalendarioLeyenda,
  Contenido: CalendarioContenido,
  Modal: CalendarioModal,
};

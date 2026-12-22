"use client";

import { createContext, use, useMemo, useState, type ReactNode } from "react";
import type { TecnicoResumenDto } from "@/modules/identity/contracts";
import type { EstadoOrden, OrdenListaDto, OrdenesCalendarioResponse } from "../../contracts";
import {
  dateFromBogotaParts,
  getBogotaDayKey,
  getWeekStartBogota,
  parseBogotaDayKey,
} from "./calendario-grid";

export type VistaCalendario = "semana" | "mes";

const monthLongFmt = new Intl.DateTimeFormat("es-CO", { month: "long", timeZone: "America/Bogota" });
const monthShortFmt = new Intl.DateTimeFormat("es-CO", { month: "short", timeZone: "America/Bogota" });

function formatPeriodoLabel(vista: VistaCalendario, fechaReferencia: Date): string {
  if (vista === "mes") {
    const { year } = parseBogotaDayKey(getBogotaDayKey(fechaReferencia));
    const mes = monthLongFmt.format(fechaReferencia);
    return `${mes.charAt(0).toUpperCase()}${mes.slice(1)} ${year}`;
  }
  const startDate = getWeekStartBogota(fechaReferencia);
  const start = parseBogotaDayKey(getBogotaDayKey(startDate));
  const endDate = dateFromBogotaParts(start.year, start.month, start.day + 6);
  const end = parseBogotaDayKey(getBogotaDayKey(endDate));
  const startMonth = monthShortFmt.format(startDate).replace(/\.$/, "");
  const endMonth = monthShortFmt.format(endDate).replace(/\.$/, "");

  if (start.year !== end.year) {
    return `${start.day} ${startMonth} ${start.year} – ${end.day} ${endMonth} ${end.year}`;
  }
  if (start.month !== end.month) {
    return `${start.day} ${startMonth} – ${end.day} ${endMonth} ${end.year}`;
  }
  return `${start.day} – ${end.day} ${endMonth} ${end.year}`;
}

export interface CalendarioContextValue {
  state: {
    vista: VistaCalendario;
    fechaReferencia: Date;
    tecnicoId: string;
    estadoFiltro: EstadoOrden | null;
    ordenSeleccionada: OrdenListaDto | null;
    isLoading: boolean;
    /** Se muestran datos del período anterior mientras llegan los nuevos. */
    isActualizando: boolean;
    isError: boolean;
    errorMensaje: string;
    ordenesFiltradas: OrdenListaDto[];
    sinProgramarCount: number;
    tecnicos: TecnicoResumenDto[];
    periodoLabel: string;
  };
  actions: {
    setVista: (vista: VistaCalendario) => void;
    moverPeriodo: (delta: -1 | 1) => void;
    irAHoy: () => void;
    setTecnicoId: (id: string) => void;
    toggleEstadoFiltro: (estado: EstadoOrden) => void;
    limpiarFiltros: () => void;
    setOrdenSeleccionada: (orden: OrdenListaDto | null) => void;
    reintentar: () => void;
  };
}

const CalendarioContext = createContext<CalendarioContextValue | null>(null);

export function useCalendarioContext(): CalendarioContextValue {
  const ctx = use(CalendarioContext);
  if (!ctx) {
    throw new Error("Los componentes de Calendario deben usarse dentro de Calendario.Root");
  }
  return ctx;
}

export interface CalendarioRootProps {
  vista: VistaCalendario;
  onVistaChange: (vista: VistaCalendario) => void;
  fechaReferencia: Date;
  onFechaReferenciaChange: (fecha: Date) => void;
  tecnicoId: string;
  onTecnicoIdChange: (id: string) => void;
  data: OrdenesCalendarioResponse | undefined;
  tecnicos: TecnicoResumenDto[];
  isLoading: boolean;
  isActualizando: boolean;
  isError: boolean;
  error: unknown;
  onReintentar: () => void;
  children: ReactNode;
}

export function CalendarioRoot({
  vista,
  onVistaChange,
  fechaReferencia,
  onFechaReferenciaChange,
  tecnicoId,
  onTecnicoIdChange,
  data,
  tecnicos,
  isLoading,
  isActualizando,
  isError,
  error,
  onReintentar,
  children,
}: CalendarioRootProps) {
  const [estadoFiltro, setEstadoFiltro] = useState<EstadoOrden | null>(null);
  const [ordenSeleccionada, setOrdenSeleccionada] = useState<OrdenListaDto | null>(null);

  const items = useMemo(() => data?.items ?? [], [data]);
  const ordenesFiltradas = useMemo(() => {
    if (!estadoFiltro) return items;
    return items.filter((o) => o.estado === estadoFiltro);
  }, [items, estadoFiltro]);

  function moverPeriodo(delta: -1 | 1) {
    const { year, month, day } = parseBogotaDayKey(getBogotaDayKey(fechaReferencia));
    if (vista === "semana") {
      onFechaReferenciaChange(dateFromBogotaParts(year, month, day + delta * 7));
      return;
    }
    const targetFirst = new Date(Date.UTC(year, month - 1 + delta, 1, 17, 0, 0));
    const targetYear = targetFirst.getUTCFullYear();
    const targetMonth = targetFirst.getUTCMonth() + 1;
    const maxDay = new Date(Date.UTC(targetYear, targetMonth, 0)).getUTCDate();
    onFechaReferenciaChange(dateFromBogotaParts(targetYear, targetMonth, Math.min(day, maxDay)));
  }

  const errorMensaje =
    error instanceof Error && error.message
      ? error.message
      : "Revisa tu conexión e intenta de nuevo.";

  const value: CalendarioContextValue = {
    state: {
      vista,
      fechaReferencia,
      tecnicoId,
      estadoFiltro,
      ordenSeleccionada,
      isLoading,
      isActualizando,
      isError,
      errorMensaje,
      ordenesFiltradas,
      sinProgramarCount: data?.sinProgramar ?? 0,
      tecnicos,
      periodoLabel: formatPeriodoLabel(vista, fechaReferencia),
    },
    actions: {
      setVista: onVistaChange,
      moverPeriodo,
      irAHoy: () => onFechaReferenciaChange(new Date()),
      setTecnicoId: onTecnicoIdChange,
      toggleEstadoFiltro: (estado) =>
        setEstadoFiltro((prev) => (prev === estado ? null : estado)),
      limpiarFiltros: () => {
        onTecnicoIdChange("");
        setEstadoFiltro(null);
      },
      setOrdenSeleccionada,
      reintentar: onReintentar,
    },
  };

  return (
    <CalendarioContext value={value}>
      <div className="flex min-h-0 flex-1 flex-col gap-4 md:h-full md:overflow-hidden">
        {children}
      </div>
    </CalendarioContext>
  );
}

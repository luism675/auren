"use client";

import { createContext, use, useId, useMemo, useState, type ReactNode } from "react";
import type { OrdenDelDia, ResumenVista } from "../../contracts";
import {
  calcularPorcentaje,
  esOrdenActiva,
  requiereTecnico,
} from "../lib/formato-resumen";

export type FiltroAgenda = "TODAS" | "ACTIVAS" | "SIN_TECNICO" | "COMPLETADAS";

interface ResumenState {
  resumen: ResumenVista;
  filtroAgenda: FiltroAgenda;
  agendaFiltrada: OrdenDelDia[];
  conteosAgenda: Record<FiltroAgenda, number>;
  pctFinalizadoHoy: number;
  pctCobroHistorico: number;
}

interface ResumenActions {
  setFiltroAgenda: (filtro: FiltroAgenda) => void;
}

interface ResumenMeta {
  hoyHeadingId: string;
  historicoHeadingId: string;
}

interface ResumenContextValue {
  state: ResumenState;
  actions: ResumenActions;
  meta: ResumenMeta;
}

const ResumenContext = createContext<ResumenContextValue | null>(null);

function filtrarAgenda(agenda: OrdenDelDia[], filtro: FiltroAgenda): OrdenDelDia[] {
  switch (filtro) {
    case "ACTIVAS":
      return agenda.filter((orden) => esOrdenActiva(orden.estado));
    case "SIN_TECNICO":
      return agenda.filter(
        (orden) => !orden.tecnicoNombre && requiereTecnico(orden.estado),
      );
    case "COMPLETADAS":
      return agenda.filter((orden) => orden.estado === "COMPLETADA");
    case "TODAS":
      return agenda;
  }
}

export function ResumenProvider({
  resumen,
  children,
}: {
  resumen: ResumenVista;
  children: ReactNode;
}) {
  const [filtroAgenda, setFiltroAgenda] = useState<FiltroAgenda>("TODAS");
  const hoyHeadingId = useId();
  const historicoHeadingId = useId();

  const value = useMemo<ResumenContextValue>(() => {
    const { agenda, finalizadas, total: totalHoy } = resumen.hoy;
    const { cobrado, valorCotizado } = resumen.total;

    const conteosAgenda: Record<FiltroAgenda, number> = {
      TODAS: agenda.length,
      ACTIVAS: agenda.filter((orden) => esOrdenActiva(orden.estado)).length,
      SIN_TECNICO: agenda.filter(
        (orden) => !orden.tecnicoNombre && requiereTecnico(orden.estado),
      ).length,
      COMPLETADAS: agenda.filter((orden) => orden.estado === "COMPLETADA").length,
    };

    return {
      state: {
        resumen,
        filtroAgenda,
        agendaFiltrada: filtrarAgenda(agenda, filtroAgenda),
        conteosAgenda,
        pctFinalizadoHoy: calcularPorcentaje(finalizadas, totalHoy),
        pctCobroHistorico: calcularPorcentaje(cobrado, valorCotizado),
      },
      actions: {
        setFiltroAgenda,
      },
      meta: {
        hoyHeadingId,
        historicoHeadingId,
      },
    };
  }, [resumen, filtroAgenda, hoyHeadingId, historicoHeadingId]);

  return <ResumenContext value={value}>{children}</ResumenContext>;
}

export function useResumenContext(): ResumenContextValue {
  const ctx = use(ResumenContext);
  if (!ctx) {
    throw new Error("useResumenContext debe usarse dentro de ResumenProvider");
  }
  return ctx;
}

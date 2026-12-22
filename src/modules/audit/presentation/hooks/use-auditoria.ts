"use client";

import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { POR_PAGINA_DEFECTO } from "@/shared/application/pagination";
import type { FiltrosLogs, FiltrosSesiones } from "../../contracts";
import {
  fetchLogs,
  fetchResumenAuditoria,
  fetchSesiones,
  fetchUsuariosConSesiones,
} from "../api-client";

export function useLogsAuditoria(filtros: FiltrosLogs, pagina: number, enabled: boolean) {
  return useQuery({
    queryKey: ["auditoria", "logs", filtros, pagina],
    queryFn: () => fetchLogs(filtros, { pagina, porPagina: POR_PAGINA_DEFECTO }),
    placeholderData: keepPreviousData,
    enabled,
  });
}

export function useUsuariosConSesiones(filtros: FiltrosSesiones, pagina: number, enabled: boolean) {
  return useQuery({
    queryKey: ["auditoria", "usuarios", filtros, pagina],
    queryFn: () => fetchUsuariosConSesiones(filtros, { pagina, porPagina: POR_PAGINA_DEFECTO }),
    placeholderData: keepPreviousData,
    enabled,
  });
}

export function useSesionesUsuario(
  filtros: FiltrosSesiones & { usuarioId: string },
  pagina: number,
) {
  return useQuery({
    queryKey: ["auditoria", "sesiones", filtros, pagina],
    queryFn: () => fetchSesiones(filtros, { pagina, porPagina: POR_PAGINA_DEFECTO }),
    placeholderData: keepPreviousData,
  });
}

/** Consulta propia: no depende de filtros ni de la página. */
export function useResumenAuditoria() {
  return useQuery({
    queryKey: ["auditoria", "resumen"],
    queryFn: fetchResumenAuditoria,
    staleTime: 60_000,
  });
}

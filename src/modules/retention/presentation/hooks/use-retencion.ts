"use client";

import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { Paginacion } from "@/shared/application/pagination";
import type {
  ActualizarReferidoInput,
  FiltrosPorVencer,
  FiltrosReferidos,
  FiltrosValoraciones,
} from "../../contracts";
import {
  fetchPorVencer,
  fetchReferidos,
  fetchResumenRetencion,
  fetchValoraciones,
  patchActualizarReferido,
  patchAtenderValoracion,
} from "../api-client";

/** Indicadores del módulo; no dependen de la pestaña, los filtros ni la página. */
export function useResumenRetencion() {
  return useQuery({ queryKey: ["retencion", "resumen"], queryFn: fetchResumenRetencion });
}

export function usePorVencer(
  filtros: FiltrosPorVencer & Paginacion,
  options: { enabled: boolean },
) {
  return useQuery({
    queryKey: ["retencion", "por-vencer", filtros],
    queryFn: () => fetchPorVencer(filtros),
    placeholderData: keepPreviousData,
    enabled: options.enabled,
  });
}

export function useValoraciones(
  filtros: FiltrosValoraciones & Paginacion,
  options: { enabled: boolean },
) {
  return useQuery({
    queryKey: ["retencion", "valoraciones", filtros],
    queryFn: () => fetchValoraciones(filtros),
    placeholderData: keepPreviousData,
    enabled: options.enabled,
  });
}

export function useMarcarValoracionAtendida() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => patchAtenderValoracion(id),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ["retencion"] });
    },
  });
}

export function useReferidos(
  filtros: FiltrosReferidos & Paginacion,
  options: { enabled: boolean },
) {
  return useQuery({
    queryKey: ["retencion", "referidos", filtros],
    queryFn: () => fetchReferidos(filtros),
    placeholderData: keepPreviousData,
    enabled: options.enabled,
  });
}

export function useActualizarReferido() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, input }: { id: string; input: ActualizarReferidoInput }) =>
      patchActualizarReferido(id, input),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ["retencion"] });
    },
  });
}

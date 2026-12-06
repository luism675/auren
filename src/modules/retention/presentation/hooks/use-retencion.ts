"use client";

import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type {
  ActualizarReferidoInput,
  FiltrosPorVencer,
  FiltrosReferidos,
  FiltrosValoraciones,
} from "../../contracts";
import {
  fetchPorVencer,
  fetchReferidos,
  fetchValoraciones,
  patchActualizarReferido,
  patchAtenderValoracion,
} from "../api-client";

export function usePorVencer(
  filtros: FiltrosPorVencer = {},
  options: { enabled?: boolean } = {},
) {
  return useQuery({
    queryKey: ["retencion", "por-vencer", filtros],
    queryFn: () => fetchPorVencer(filtros),
    placeholderData: keepPreviousData,
    enabled: options.enabled ?? true,
  });
}

export function useValoraciones(
  filtros: FiltrosValoraciones = {},
  options: { enabled?: boolean } = {},
) {
  return useQuery({
    queryKey: ["retencion", "valoraciones", filtros],
    queryFn: () => fetchValoraciones(filtros),
    placeholderData: keepPreviousData,
    enabled: options.enabled ?? true,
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
  filtros: FiltrosReferidos = {},
  options: { enabled?: boolean } = {},
) {
  return useQuery({
    queryKey: ["retencion", "referidos", filtros],
    queryFn: () => fetchReferidos(filtros),
    placeholderData: keepPreviousData,
    enabled: options.enabled ?? true,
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

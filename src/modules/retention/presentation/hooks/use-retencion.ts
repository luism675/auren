"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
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

export function usePorVencer(filtros: FiltrosPorVencer = {}) {
  return useQuery({
    queryKey: ["retencion", "por-vencer", filtros],
    queryFn: () => fetchPorVencer(filtros),
  });
}

export function useValoraciones(filtros: FiltrosValoraciones = {}) {
  return useQuery({
    queryKey: ["retencion", "valoraciones", filtros],
    queryFn: () => fetchValoraciones(filtros),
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

export function useReferidos(filtros: FiltrosReferidos = {}) {
  return useQuery({
    queryKey: ["retencion", "referidos", filtros],
    queryFn: () => fetchReferidos(filtros),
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

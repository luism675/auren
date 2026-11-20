"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { CrearOrdenInput, FiltrosOrdenes } from "../../contracts";
import {
  fetchOrdenes,
  fetchServiciosActivos,
  fetchTecnicosActivos,
  postCrearOrden,
} from "../api-client";

export function useOrdenes(filtros: FiltrosOrdenes = {}) {
  return useQuery({
    queryKey: ["ordenes", "list", filtros],
    queryFn: () => fetchOrdenes(filtros),
  });
}

export function useCrearOrden() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (input: CrearOrdenInput) => postCrearOrden(input),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ["ordenes"] });
    },
  });
}

export function useServiciosActivos() {
  return useQuery({
    queryKey: ["servicios", "list", { activos: true }],
    queryFn: () => fetchServiciosActivos(),
  });
}

export function useTecnicosActivos() {
  return useQuery({
    queryKey: ["usuarios", "tecnicos"],
    queryFn: () => fetchTecnicosActivos(),
  });
}

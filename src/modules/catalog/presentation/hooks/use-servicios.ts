"use client";

import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type {
  ActualizarServicioInput,
  FiltrosServicios,
  ServicioFormInput,
} from "../../contracts";
import {
  fetchServicios,
  patchActualizarServicio,
  postCrearServicio,
} from "../api-client";

export function useServicios(filtros: FiltrosServicios = {}) {
  return useQuery({
    queryKey: ["servicios", "list", filtros],
    queryFn: () => fetchServicios(filtros),
    placeholderData: keepPreviousData,
  });
}

export function useCrearServicio() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (input: ServicioFormInput) => postCrearServicio(input),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["servicios"] }),
  });
}

export function useActualizarServicio() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, input }: { id: string; input: ActualizarServicioInput }) =>
      patchActualizarServicio(id, input),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["servicios"] }),
  });
}

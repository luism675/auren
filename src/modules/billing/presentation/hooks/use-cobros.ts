"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type {
  ActualizarFacturaInput,
  FiltrosCaja,
  RegistrarPagoInput,
} from "../../contracts";
import {
  fetchCobros,
  patchActualizarFactura,
  postRegistrarPago,
} from "../api-client";

export function useCobros(filtros: FiltrosCaja = {}) {
  return useQuery({
    queryKey: ["cobros", "list", filtros],
    queryFn: () => fetchCobros(filtros),
  });
}

export function useRegistrarPago() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, input }: { id: string; input: RegistrarPagoInput }) =>
      postRegistrarPago(id, input),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ["cobros"] });
    },
  });
}

export function useActualizarFactura() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, input }: { id: string; input: ActualizarFacturaInput }) =>
      patchActualizarFactura(id, input),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ["cobros"] });
    },
  });
}

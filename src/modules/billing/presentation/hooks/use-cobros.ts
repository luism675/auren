"use client";

import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type {
  ActualizarFacturaInput,
  FiltrosCaja,
  RegistrarPagoInput,
  SubirFacturaInput,
} from "../../contracts";
import {
  deleteFacturaFoto,
  fetchCobros,
  patchActualizarFactura,
  postRegistrarPago,
  postSubirFacturaFoto,
} from "../api-client";

export function useCobros(filtros: FiltrosCaja = {}) {
  return useQuery({
    queryKey: ["cobros", "list", filtros],
    queryFn: () => fetchCobros(filtros),
    placeholderData: keepPreviousData,
  });
}

export function useRegistrarPago() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, input }: { id: string; input: RegistrarPagoInput }) =>
      postRegistrarPago(id, input),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ["cobros"] });
      void qc.invalidateQueries({ queryKey: ["dashboard"] });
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
      void qc.invalidateQueries({ queryKey: ["dashboard"] });
    },
  });
}

export function useSubirFacturaFoto() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, input }: { id: string; input: SubirFacturaInput }) =>
      postSubirFacturaFoto(id, input),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ["cobros"] });
      void qc.invalidateQueries({ queryKey: ["dashboard"] });
    },
  });
}

export function useEliminarFacturaFoto() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, comprobanteId }: { id: string; comprobanteId: string }) =>
      deleteFacturaFoto(id, comprobanteId),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ["cobros"] });
      void qc.invalidateQueries({ queryKey: ["dashboard"] });
    },
  });
}

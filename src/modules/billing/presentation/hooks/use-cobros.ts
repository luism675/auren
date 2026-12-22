"use client";

import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { Paginacion } from "@/shared/application/pagination";
import type {
  ActualizarFacturaInput,
  FiltrosCaja,
  MovimientoCajaDto,
  RegistrarPagoInput,
  SubirFacturaInput,
} from "../../contracts";
import {
  deleteFacturaFoto,
  fetchCobro,
  fetchCobros,
  patchActualizarFactura,
  postRegistrarPago,
  postSubirFacturaFoto,
} from "../api-client";

export function useCobros(filtros: FiltrosCaja, paginacion: Paginacion) {
  return useQuery({
    queryKey: ["cobros", "list", filtros, paginacion],
    queryFn: () => fetchCobros(filtros, paginacion),
    placeholderData: keepPreviousData,
  });
}

/** Detalle de un movimiento; `previo` se muestra mientras llega la respuesta, y no se guarda en caché. */
export function useCobro(id: string | null, previo: MovimientoCajaDto | undefined) {
  return useQuery({
    queryKey: ["cobros", "detail", id],
    queryFn: () => fetchCobro(id!),
    enabled: id !== null,
    placeholderData: previo,
    gcTime: 0,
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

"use client";

import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { Paginacion } from "@/shared/application/pagination";
import type {
  ActualizarOrdenInput,
  CrearOrdenInput,
  FiltrosOrdenes,
  FinalizarOrdenInput,
  ProgramarOrdenInput,
  ReprogramarOrdenInput,
} from "../../contracts";
import {
  deleteEvidenciaOrden,
  fetchClienteDetalle,
  fetchCobroOrden,
  fetchEvidenciasOrden,
  fetchOrden,
  fetchOrdenes,
  fetchOrdenesCalendario,
  fetchServiciosActivos,
  fetchTecnicosActivos,
  patchActualizarOrden,
  postCancelarOrden,
  postCrearOrden,
  postFinalizarOrden,
  postIniciarOrden,
  postProgramarOrden,
  postReprogramarOrden,
  type FiltrosCalendario,
} from "../api-client";

function invalidarQueriesRelacionadas(qc: ReturnType<typeof useQueryClient>) {
  void qc.invalidateQueries({ queryKey: ["ordenes"] });
  void qc.invalidateQueries({ queryKey: ["cobros"] });
  void qc.invalidateQueries({ queryKey: ["retencion"] });
  void qc.invalidateQueries({ queryKey: ["dashboard"] });
}

export function useOrdenes(filtros: FiltrosOrdenes & Paginacion) {
  return useQuery({
    queryKey: ["ordenes", "list", filtros],
    queryFn: () => fetchOrdenes(filtros),
    placeholderData: keepPreviousData,
  });
}

export function useOrdenesCalendario(filtros: FiltrosCalendario) {
  return useQuery({
    queryKey: ["ordenes", "calendario", filtros],
    queryFn: () => fetchOrdenesCalendario(filtros),
    placeholderData: keepPreviousData,
  });
}

export function useOrden(id: string | null) {
  return useQuery({
    queryKey: ["ordenes", "detail", id],
    queryFn: () => fetchOrden(id!),
    enabled: Boolean(id),
  });
}

export function useClienteDetalle(id: string | null) {
  return useQuery({
    queryKey: ["clientes", "detail", id],
    queryFn: () => fetchClienteDetalle(id!),
    enabled: Boolean(id),
  });
}

export function useCobroOrden(id: string | null, enabled = true) {
  return useQuery({
    queryKey: ["cobros", "orden", id],
    queryFn: () => fetchCobroOrden(id!),
    enabled: Boolean(id) && enabled,
  });
}

export function useEvidenciasOrden(ordenId: string | null, enabled = true) {
  return useQuery({
    queryKey: ["ordenes", "evidencias", ordenId],
    queryFn: () => fetchEvidenciasOrden(ordenId!),
    enabled: Boolean(ordenId) && enabled,
  });
}

export function useEliminarEvidenciaOrden(ordenId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (evidenciaId: string) => deleteEvidenciaOrden(ordenId, evidenciaId),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ["ordenes", "evidencias", ordenId] });
    },
  });
}

export function useCrearOrden() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (input: CrearOrdenInput) => postCrearOrden(input),
    onSuccess: () => invalidarQueriesRelacionadas(qc),
  });
}

export function useActualizarOrden() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, input }: { id: string; input: ActualizarOrdenInput }) =>
      patchActualizarOrden(id, input),
    onSuccess: () => invalidarQueriesRelacionadas(qc),
  });
}

export function useProgramarOrden() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, input }: { id: string; input: ProgramarOrdenInput }) =>
      postProgramarOrden(id, input),
    onSuccess: () => invalidarQueriesRelacionadas(qc),
  });
}

export function useReprogramarOrden() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, input }: { id: string; input: ReprogramarOrdenInput }) =>
      postReprogramarOrden(id, input),
    onSuccess: () => invalidarQueriesRelacionadas(qc),
  });
}

export function useIniciarOrden() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => postIniciarOrden(id),
    onSuccess: () => invalidarQueriesRelacionadas(qc),
  });
}

export function useFinalizarOrden() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, input }: { id: string; input?: FinalizarOrdenInput }) =>
      postFinalizarOrden(id, input),
    onSuccess: () => invalidarQueriesRelacionadas(qc),
  });
}

export function useCancelarOrden() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => postCancelarOrden(id),
    onSuccess: () => invalidarQueriesRelacionadas(qc),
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

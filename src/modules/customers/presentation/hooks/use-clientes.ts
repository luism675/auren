"use client";

import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type {
  ActualizarClienteInput,
  ClienteResumenDto,
  ConsultaClientes,
  CrearClienteInput,
} from "../../contracts";
import { normalizarTelefono } from "@/shared/presentation/format";
import {
  deleteArchivarCliente,
  fetchCliente,
  fetchClientes,
  fetchTelefonoDuplicado,
  fetchUbicacionesClientes,
  patchActualizarCliente,
  postCrearCliente,
} from "../api-client";
import { useValorDiferido } from "./use-valor-diferido";

/** Una página del directorio; nunca la lista completa. */
export function useClientes(
  filtros: ConsultaClientes = {},
  { enabled = true }: { enabled?: boolean } = {},
) {
  return useQuery({
    queryKey: ["clientes", "list", filtros],
    queryFn: () => fetchClientes(filtros),
    placeholderData: keepPreviousData,
    enabled,
  });
}

/** Municipios y barrios con clientes; cambian poco y se invalidan al guardar un cliente. */
export function useUbicacionesClientes() {
  return useQuery({
    queryKey: ["clientes", "ubicaciones"],
    queryFn: fetchUbicacionesClientes,
    staleTime: 5 * 60_000,
  });
}

/** Avisa si otro cliente ya usa el teléfono; `excluirId` es el cliente que se edita. */
export function useTelefonoDuplicado(telefono: string, excluirId?: string): boolean {
  const digitos = normalizarTelefono(telefono);
  const consultado = useValorDiferido(digitos);
  const { data } = useQuery({
    // Fuera de "clientes": al crear uno no debe reconsultarse y avisar contra el recién creado.
    queryKey: ["clientes-telefono", consultado, excluirId ?? null],
    queryFn: () => fetchTelefonoDuplicado(consultado, excluirId),
    enabled: consultado.length >= 7,
    staleTime: 0,
  });
  return digitos.length >= 7 && digitos === consultado && (data?.duplicado ?? false);
}

/** Guarda en caché un cliente ya recibido para mostrarlo sin volver a pedirlo. */
export function useRecordarCliente() {
  const qc = useQueryClient();
  return (cliente: ClienteResumenDto) =>
    qc.setQueryData(["clientes", "detail", cliente.id], cliente);
}

export function useCrearCliente() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (input: CrearClienteInput) => postCrearCliente(input),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ["clientes"] });
    },
  });
}

export function useCliente(id: string) {
  return useQuery({
    queryKey: ["clientes", "detail", id],
    queryFn: () => fetchCliente(id),
    enabled: Boolean(id),
  });
}

export function useActualizarCliente(id: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (input: ActualizarClienteInput) => patchActualizarCliente(id, input),
    onSuccess: (data) => {
      qc.setQueryData(["clientes", "detail", id], data);
      void qc.invalidateQueries({ queryKey: ["clientes", "ubicaciones"] });
      return qc.invalidateQueries({ queryKey: ["clientes", "list"] });
    },
  });
}

export function useArchivarCliente() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => deleteArchivarCliente(id),
    onSuccess: async (_data, id) => {
      void qc.invalidateQueries({ queryKey: ["clientes", "ubicaciones"] });
      await qc.invalidateQueries({ queryKey: ["clientes", "list"] });
      // Al final: con el detalle abierto, quitarlo antes volvería a pedir el cliente archivado.
      qc.removeQueries({ queryKey: ["clientes", "detail", id] });
    },
  });
}

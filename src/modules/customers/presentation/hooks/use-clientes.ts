"use client";

import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { ActualizarClienteInput, CrearClienteInput, FiltrosClientes } from "../../contracts";
import {
  deleteArchivarCliente,
  fetchCliente,
  fetchClientes,
  patchActualizarCliente,
  postCrearCliente,
} from "../api-client";

export function useClientes(filtros: FiltrosClientes = {}) {
  return useQuery({
    queryKey: ["clientes", "list", filtros],
    queryFn: () => fetchClientes(filtros),
    placeholderData: keepPreviousData,
  });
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
      return qc.invalidateQueries({ queryKey: ["clientes", "list"] });
    },
  });
}

export function useArchivarCliente() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => deleteArchivarCliente(id),
    onSuccess: (_data, id) => {
      qc.removeQueries({ queryKey: ["clientes", "detail", id] });
      return qc.invalidateQueries({ queryKey: ["clientes", "list"] });
    },
  });
}

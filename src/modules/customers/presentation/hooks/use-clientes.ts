"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { CrearClienteInput, FiltrosClientes } from "../../contracts";
import { fetchClientes, postCrearCliente } from "../api-client";

export function useClientes(filtros: FiltrosClientes = {}) {
  return useQuery({
    queryKey: ["clientes", "list", filtros],
    queryFn: () => fetchClientes(filtros),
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

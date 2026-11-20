"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type {
  ActualizarUsuarioInput,
  CrearUsuarioInput,
  FiltrosUsuarios,
  LoginInput,
  RegistroInput,
} from "../../contracts";
import {
  fetchUsuarios,
  patchActualizarUsuario,
  postCrearUsuario,
  postLogin,
  postRegistro,
} from "../api-client";

export function useUsuarios(filtros: FiltrosUsuarios = {}) {
  return useQuery({
    queryKey: ["usuarios", "list", filtros],
    queryFn: () => fetchUsuarios(filtros),
  });
}

export function useCrearUsuario() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (input: CrearUsuarioInput) => postCrearUsuario(input),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ["usuarios"] });
    },
  });
}

export function useActualizarUsuario() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, input }: { id: string; input: Partial<ActualizarUsuarioInput> }) =>
      patchActualizarUsuario(id, input),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ["usuarios"] });
    },
  });
}

export function useLogin() {
  return useMutation({
    mutationFn: (input: LoginInput) => postLogin(input),
  });
}

export function useRegistro() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (input: RegistroInput) => postRegistro(input),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ["usuarios"] });
    },
  });
}

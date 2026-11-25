"use client";

import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type {
  ActualizarMiPerfilInput,
  ActualizarUsuarioInput,
  CambiarMiPasswordInput,
  CrearUsuarioInput,
  FiltrosUsuarios,
  LoginInput,
  RegistroInput,
} from "../../contracts";
import {
  deleteEliminarMiCuenta,
  deleteEliminarUsuario,
  fetchSesionActual,
  fetchUsuarios,
  patchActualizarMiPerfil,
  patchActualizarUsuario,
  patchCambiarMiPassword,
  postCrearUsuario,
  postLogin,
  postReactivarCuenta,
  postLogout,
  postRegistro,
} from "../api-client";

export function useUsuarios(filtros: FiltrosUsuarios = {}) {
  return useQuery({
    queryKey: ["usuarios", "list", filtros],
    queryFn: () => fetchUsuarios(filtros),
    placeholderData: keepPreviousData,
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

export function useEliminarUsuario() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, permanente }: { id: string; permanente?: boolean }) =>
      deleteEliminarUsuario(id, { permanente }),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ["usuarios"] });
    },
  });
}

export function useSesionActual() {
  return useQuery({
    queryKey: ["auth", "me"],
    queryFn: () => fetchSesionActual(),
    retry: false,
    staleTime: 60_000,
  });
}

export function useLogin() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (input: LoginInput) => postLogin(input),
    onSuccess: (data) => {
      qc.setQueryData(["auth", "me"], { usuario: data.usuario });
    },
  });
}

export function useReactivarCuenta() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (input: LoginInput) => postReactivarCuenta(input),
    onSuccess: (data) => {
      qc.setQueryData(["auth", "me"], { usuario: data.usuario });
    },
  });
}

export function useRegistro() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (input: RegistroInput) => postRegistro(input),
    onSuccess: (data) => {
      qc.setQueryData(["auth", "me"], { usuario: data.usuario });
      void qc.invalidateQueries({ queryKey: ["usuarios"] });
    },
  });
}

export function useLogout() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: () => postLogout(),
    onSuccess: () => {
      qc.removeQueries({ queryKey: ["auth"] });
      qc.clear();
    },
  });
}

export function useActualizarMiPerfil() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (input: Partial<ActualizarMiPerfilInput>) => patchActualizarMiPerfil(input),
    onSuccess: (data) => {
      qc.setQueryData(["auth", "me"], data);
      void qc.invalidateQueries({ queryKey: ["usuarios"] });
    },
  });
}

export function useCambiarMiPassword() {
  return useMutation({
    mutationFn: (input: CambiarMiPasswordInput) => patchCambiarMiPassword(input),
  });
}

export function useEliminarMiCuenta() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (opciones?: { permanente?: boolean }) => deleteEliminarMiCuenta(opciones),
    onSuccess: () => {
      qc.removeQueries({ queryKey: ["auth"] });
      qc.clear();
    },
  });
}

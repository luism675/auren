"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type {
  RecomendarPersonaPortalInput,
  SolicitarServicioPortalInput,
  ValorarServicioPortalInput,
} from "../../contracts";
import {
  deleteRevocarEnlacePortal,
  fetchEnlacesPortalCliente,
  fetchPortalVista,
  postGenerarEnlacePortal,
  postRecomendarPersonaPortal,
  postSolicitarServicioPortal,
  postValorarServicioPortal,
} from "../api-client";

export function usePortalVista(token: string) {
  return useQuery({
    queryKey: ["portal", token],
    queryFn: () => fetchPortalVista(token),
    retry: false,
  });
}

export function useSolicitarServicioPortal(token: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (input: SolicitarServicioPortalInput) =>
      postSolicitarServicioPortal(token, input),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ["portal", token] });
    },
  });
}

export function useValorarServicioPortal(token: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (input: ValorarServicioPortalInput) =>
      postValorarServicioPortal(token, input),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ["portal", token] });
    },
  });
}

export function useRecomendarPersonaPortal(token: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (input: RecomendarPersonaPortalInput) =>
      postRecomendarPersonaPortal(token, input),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ["portal", token] });
    },
  });
}

export function useEnlacesPortalCliente(clienteId: string, enabled = true) {
  return useQuery({
    queryKey: ["portal-links", clienteId],
    queryFn: () => fetchEnlacesPortalCliente(clienteId),
    enabled: enabled && Boolean(clienteId),
  });
}

export function useGenerarEnlacePortal(clienteId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: () => postGenerarEnlacePortal(clienteId),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ["portal-links", clienteId] });
    },
  });
}

export function useRevocarEnlacePortal(clienteId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (tokenId: string) => deleteRevocarEnlacePortal(tokenId),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ["portal-links", clienteId] });
    },
  });
}

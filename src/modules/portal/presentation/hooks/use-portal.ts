"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type {
  RecomendarPersonaPortalInput,
  SolicitarServicioPortalInput,
  ValorarServicioPortalInput,
} from "../../contracts";
import {
  fetchPortalVista,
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

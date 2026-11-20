"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { ActualizarConfiguracionInput, SubirLogoInput } from "../../contracts";
import {
  fetchConfiguracion,
  patchActualizarConfiguracion,
  postSubirLogo,
} from "../api-client";

export function useConfiguracion() {
  return useQuery({
    queryKey: ["configuracion", "empresa"],
    queryFn: () => fetchConfiguracion(),
  });
}

export function useActualizarConfiguracion() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (input: ActualizarConfiguracionInput) => patchActualizarConfiguracion(input),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ["configuracion"] });
    },
  });
}

export function useSubirLogo() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (input: SubirLogoInput) => postSubirLogo(input),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ["configuracion"] });
    },
  });
}

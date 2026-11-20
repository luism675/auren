import { apiFetch } from "@/shared/presentation/api-client";
import type {
  ActualizarServicioInput,
  FiltrosServicios,
  ServicioDto,
  ServicioFormInput,
} from "../contracts";

export function fetchServicios(filtros: FiltrosServicios = {}): Promise<ServicioDto[]> {
  const params = new URLSearchParams();
  if (filtros.q?.trim()) params.set("q", filtros.q.trim());
  if (filtros.estado) params.set("estado", filtros.estado);
  if (filtros.soloCertificado) params.set("soloCertificado", "true");

  const qs = params.toString();
  return apiFetch<ServicioDto[]>(qs ? `/api/servicios?${qs}` : "/api/servicios");
}

export function postCrearServicio(input: ServicioFormInput): Promise<ServicioDto> {
  return apiFetch<ServicioDto>("/api/servicios", {
    method: "POST",
    body: input,
  });
}

export function patchActualizarServicio(
  id: string,
  input: ActualizarServicioInput,
): Promise<ServicioDto> {
  return apiFetch<ServicioDto>(`/api/servicios/${id}`, {
    method: "PATCH",
    body: input,
  });
}

import { apiFetch } from "@/shared/presentation/api-client";
import type {
  ActualizarReferidoInput,
  FiltrosPorVencer,
  FiltrosReferidos,
  FiltrosValoraciones,
  PorVencerResponse,
  ReferidoDto,
  ReferidosResponse,
  ValoracionDto,
  ValoracionesResponse,
} from "../contracts";

export function fetchPorVencer(filtros: FiltrosPorVencer = {}): Promise<PorVencerResponse> {
  const params = new URLSearchParams();
  if (filtros.q?.trim()) params.set("q", filtros.q.trim());
  if (filtros.ventana && filtros.ventana !== "TODOS") params.set("ventana", filtros.ventana);
  const qs = params.toString();
  return apiFetch<PorVencerResponse>(
    qs ? `/api/retencion/por-vencer?${qs}` : "/api/retencion/por-vencer",
  );
}

export function fetchValoraciones(
  filtros: FiltrosValoraciones = {},
): Promise<ValoracionesResponse> {
  const params = new URLSearchParams();
  if (filtros.q?.trim()) params.set("q", filtros.q.trim());
  if (filtros.filtro && filtros.filtro !== "TODAS") params.set("filtro", filtros.filtro);
  const qs = params.toString();
  return apiFetch<ValoracionesResponse>(
    qs ? `/api/retencion/valoraciones?${qs}` : "/api/retencion/valoraciones",
  );
}

export function patchAtenderValoracion(id: string): Promise<ValoracionDto> {
  return apiFetch<ValoracionDto>(`/api/valoraciones/${id}/atender`, { method: "PATCH" });
}

export function fetchReferidos(filtros: FiltrosReferidos = {}): Promise<ReferidosResponse> {
  const params = new URLSearchParams();
  if (filtros.q?.trim()) params.set("q", filtros.q.trim());
  if (filtros.estado && filtros.estado !== "TODOS") params.set("estado", filtros.estado);
  const qs = params.toString();
  return apiFetch<ReferidosResponse>(qs ? `/api/referidos?${qs}` : "/api/referidos");
}

export function patchActualizarReferido(
  id: string,
  input: ActualizarReferidoInput,
): Promise<ReferidoDto> {
  return apiFetch<ReferidoDto>(`/api/referidos/${id}`, {
    method: "PATCH",
    body: input,
  });
}

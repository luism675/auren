import { apiFetch } from "@/shared/presentation/api-client";
import type { Paginacion } from "@/shared/application/pagination";
import type {
  ActualizarReferidoInput,
  FiltrosPorVencer,
  FiltrosReferidos,
  FiltrosValoraciones,
  PorVencerResponse,
  ReferidoDto,
  ReferidosResponse,
  RetencionResumenDto,
  ValoracionDto,
  ValoracionesResponse,
} from "../contracts";

function paramsLista({ q, pagina, porPagina }: { q?: string } & Paginacion): URLSearchParams {
  const params = new URLSearchParams({ pagina: String(pagina), porPagina: String(porPagina) });
  if (q?.trim()) params.set("q", q.trim());
  return params;
}

export function fetchResumenRetencion(): Promise<RetencionResumenDto> {
  return apiFetch<RetencionResumenDto>("/api/retencion/resumen");
}

export function fetchPorVencer(filtros: FiltrosPorVencer & Paginacion): Promise<PorVencerResponse> {
  const params = paramsLista(filtros);
  if (filtros.ventana && filtros.ventana !== "TODOS") params.set("ventana", filtros.ventana);
  return apiFetch<PorVencerResponse>(`/api/retencion/por-vencer?${params}`);
}

export function fetchValoraciones(
  filtros: FiltrosValoraciones & Paginacion,
): Promise<ValoracionesResponse> {
  const params = paramsLista(filtros);
  if (filtros.filtro && filtros.filtro !== "TODAS") params.set("filtro", filtros.filtro);
  return apiFetch<ValoracionesResponse>(`/api/retencion/valoraciones?${params}`);
}

export function patchAtenderValoracion(id: string): Promise<ValoracionDto> {
  return apiFetch<ValoracionDto>(`/api/valoraciones/${id}/atender`, { method: "PATCH" });
}

export function fetchReferidos(filtros: FiltrosReferidos & Paginacion): Promise<ReferidosResponse> {
  const params = paramsLista(filtros);
  if (filtros.estado && filtros.estado !== "TODOS") params.set("estado", filtros.estado);
  return apiFetch<ReferidosResponse>(`/api/referidos?${params}`);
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

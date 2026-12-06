import { apiFetch } from "@/shared/presentation/api-client";
import type {
  GenerarEnlacePortalDto,
  PortalEnlaceDto,
  PortalVistaDto,
  RecomendarPersonaPortalInput,
  SolicitarServicioPortalInput,
  ValorarServicioPortalInput,
} from "../contracts";

export function fetchPortalVista(token: string): Promise<PortalVistaDto> {
  return apiFetch<PortalVistaDto>(`/api/portal/${encodeURIComponent(token)}`);
}

export function postSolicitarServicioPortal(
  token: string,
  input: SolicitarServicioPortalInput,
): Promise<{ ordenNumero: number; mensaje: string }> {
  return apiFetch<{ ordenNumero: number; mensaje: string }>(
    `/api/portal/${encodeURIComponent(token)}/solicitudes`,
    { method: "POST", body: input },
  );
}

export function postValorarServicioPortal(
  token: string,
  input: ValorarServicioPortalInput,
): Promise<{ ok: true; mensaje: string }> {
  return apiFetch<{ ok: true; mensaje: string }>(
    `/api/portal/${encodeURIComponent(token)}/valoraciones`,
    { method: "POST", body: input },
  );
}

export function postRecomendarPersonaPortal(
  token: string,
  input: RecomendarPersonaPortalInput,
): Promise<{ ok: true; mensaje: string }> {
  return apiFetch<{ ok: true; mensaje: string }>(
    `/api/portal/${encodeURIComponent(token)}/referidos`,
    { method: "POST", body: input },
  );
}

export function fetchEnlacesPortalCliente(clienteId: string): Promise<PortalEnlaceDto[]> {
  return apiFetch<PortalEnlaceDto[]>(`/api/clientes/${encodeURIComponent(clienteId)}/portal`);
}

export function postGenerarEnlacePortal(clienteId: string): Promise<GenerarEnlacePortalDto> {
  return apiFetch<GenerarEnlacePortalDto>(
    `/api/clientes/${encodeURIComponent(clienteId)}/portal`,
    { method: "POST" },
  );
}

export function deleteRevocarEnlacePortal(tokenId: string): Promise<{ ok: true }> {
  return apiFetch<{ ok: true }>(
    `/api/portal-tokens/${encodeURIComponent(tokenId)}`,
    { method: "DELETE" },
  );
}

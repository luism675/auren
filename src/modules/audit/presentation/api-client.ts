import { apiFetch } from "@/shared/presentation/api-client";
import type { AuditoriaResponse, FiltrosAuditoria } from "../contracts";

export function fetchAuditoria(filtros: FiltrosAuditoria = {}): Promise<AuditoriaResponse> {
  const params = new URLSearchParams();
  if (filtros.q?.trim()) params.set("q", filtros.q.trim());
  if (filtros.rol && filtros.rol !== "TODOS") params.set("rol", filtros.rol);
  if (filtros.accion && filtros.accion !== "TODOS") params.set("accion", filtros.accion);
  if (filtros.modulo && filtros.modulo !== "TODOS") params.set("modulo", filtros.modulo);
  if (filtros.soloActivas) params.set("soloActivas", "true");

  const qs = params.toString();
  return apiFetch<AuditoriaResponse>(qs ? `/api/auditoria?${qs}` : "/api/auditoria");
}

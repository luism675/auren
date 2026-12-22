import { apiFetch } from "@/shared/presentation/api-client";
import type {
  ActualizarClienteInput,
  ClienteResumenDto,
  ClientesListResponse,
  ConsultaClientes,
  CrearClienteInput,
  TelefonoDuplicadoDto,
  UbicacionesClientesDto,
} from "../contracts";

export function fetchClientes(filtros: ConsultaClientes = {}): Promise<ClientesListResponse> {
  const params = new URLSearchParams();
  if (filtros.q?.trim()) params.set("q", filtros.q.trim());
  if (filtros.tipo && filtros.tipo !== "TODOS") params.set("tipo", filtros.tipo);
  if (filtros.consentimiento === "SI") params.set("consentimiento", "SI");
  if (filtros.municipio?.trim()) params.set("municipio", filtros.municipio.trim());
  if (filtros.barrio?.trim()) params.set("barrio", filtros.barrio.trim());
  if (filtros.pagina) params.set("pagina", String(filtros.pagina));
  if (filtros.porPagina) params.set("porPagina", String(filtros.porPagina));

  const qs = params.toString();
  return apiFetch<ClientesListResponse>(qs ? `/api/clientes?${qs}` : "/api/clientes");
}

export function fetchUbicacionesClientes(): Promise<UbicacionesClientesDto> {
  return apiFetch<UbicacionesClientesDto>("/api/clientes/ubicaciones");
}

export function fetchTelefonoDuplicado(
  telefono: string,
  excluirId?: string,
): Promise<TelefonoDuplicadoDto> {
  const params = new URLSearchParams({ telefono });
  if (excluirId) params.set("excluirId", excluirId);
  return apiFetch<TelefonoDuplicadoDto>(`/api/clientes/telefono?${params}`);
}

export function postCrearCliente(input: CrearClienteInput): Promise<ClienteResumenDto> {
  return apiFetch<ClienteResumenDto>("/api/clientes", {
    method: "POST",
    body: input,
  });
}

export function fetchCliente(id: string): Promise<ClienteResumenDto> {
  return apiFetch<ClienteResumenDto>(`/api/clientes/${encodeURIComponent(id)}`);
}

export function patchActualizarCliente(
  id: string,
  input: ActualizarClienteInput,
): Promise<ClienteResumenDto> {
  return apiFetch<ClienteResumenDto>(`/api/clientes/${encodeURIComponent(id)}`, {
    method: "PATCH",
    body: input,
  });
}

export function deleteArchivarCliente(id: string): Promise<{ ok: true }> {
  return apiFetch<{ ok: true }>(`/api/clientes/${encodeURIComponent(id)}`, {
    method: "DELETE",
  });
}

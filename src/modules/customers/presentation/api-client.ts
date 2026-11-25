import { apiFetch } from "@/shared/presentation/api-client";
import type {
  ActualizarClienteInput,
  ClienteResumenDto,
  ClientesListResponse,
  CrearClienteInput,
  FiltrosClientes,
} from "../contracts";

export function fetchClientes(filtros: FiltrosClientes = {}): Promise<ClientesListResponse> {
  const params = new URLSearchParams();
  if (filtros.q?.trim()) params.set("q", filtros.q.trim());
  if (filtros.tipo && filtros.tipo !== "TODOS") params.set("tipo", filtros.tipo);
  if (filtros.consentimiento === "SI") params.set("consentimiento", "SI");
  if (filtros.municipio?.trim()) params.set("municipio", filtros.municipio.trim());
  if (filtros.barrio?.trim()) params.set("barrio", filtros.barrio.trim());

  const qs = params.toString();
  return apiFetch<ClientesListResponse>(qs ? `/api/clientes?${qs}` : "/api/clientes");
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

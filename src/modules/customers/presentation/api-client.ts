import { apiFetch } from "@/shared/presentation/api-client";
import type {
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

  const qs = params.toString();
  return apiFetch<ClientesListResponse>(qs ? `/api/clientes?${qs}` : "/api/clientes");
}

export function postCrearCliente(input: CrearClienteInput): Promise<ClienteResumenDto> {
  return apiFetch<ClienteResumenDto>("/api/clientes", {
    method: "POST",
    body: input,
  });
}

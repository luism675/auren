import type { MovimientoCajaDto } from "@/modules/billing/contracts";
import type { ServicioDto } from "@/modules/catalog/contracts";
import type { ClienteResumenDto } from "@/modules/customers/contracts";
import type { TecnicoResumenDto } from "@/modules/identity/contracts";
import type { Paginacion } from "@/shared/application/pagination";
import { apiFetch } from "@/shared/presentation/api-client";
import type {
  ActualizarOrdenInput,
  CrearOrdenInput,
  EvidenciaDto,
  FiltrosOrdenes,
  FinalizarOrdenInput,
  IniciarOrdenInput,
  OrdenListaDto,
  OrdenesCalendarioResponse,
  OrdenesPaginadasResponse,
  ProgramarOrdenInput,
  ReprogramarOrdenInput,
} from "../contracts";

export function fetchOrdenes(
  filtros: FiltrosOrdenes & Paginacion,
): Promise<OrdenesPaginadasResponse> {
  const params = new URLSearchParams({
    pagina: String(filtros.pagina),
    porPagina: String(filtros.porPagina),
  });
  if (filtros.q?.trim()) params.set("q", filtros.q.trim());
  if (filtros.estado && filtros.estado !== "TODOS") params.set("estado", filtros.estado);
  if (filtros.tecnicoId) params.set("tecnicoId", filtros.tecnicoId);
  if (filtros.solicitadasPorCliente) params.set("solicitadasPorCliente", "true");
  if (filtros.soloHoy) params.set("soloHoy", "true");

  return apiFetch<OrdenesPaginadasResponse>(`/api/ordenes?${params}`);
}

/** Rango del calendario en ISO: `desde` incluido, `hasta` excluido. */
export interface FiltrosCalendario {
  desde: string;
  hasta: string;
  tecnicoId?: string;
}

export function fetchOrdenesCalendario(
  filtros: FiltrosCalendario,
): Promise<OrdenesCalendarioResponse> {
  const params = new URLSearchParams({ desde: filtros.desde, hasta: filtros.hasta });
  if (filtros.tecnicoId) params.set("tecnicoId", filtros.tecnicoId);

  return apiFetch<OrdenesCalendarioResponse>(`/api/ordenes?${params}`);
}

export function fetchOrden(id: string): Promise<OrdenListaDto> {
  return apiFetch<OrdenListaDto>(`/api/ordenes/${encodeURIComponent(id)}`);
}

export function fetchClienteDetalle(id: string): Promise<ClienteResumenDto> {
  return apiFetch<ClienteResumenDto>(`/api/clientes/${encodeURIComponent(id)}`);
}

export function postCrearOrden(input: CrearOrdenInput): Promise<OrdenListaDto> {
  return apiFetch<OrdenListaDto>("/api/ordenes", {
    method: "POST",
    body: input,
  });
}

export function patchActualizarOrden(
  id: string,
  input: ActualizarOrdenInput,
): Promise<OrdenListaDto> {
  return apiFetch<OrdenListaDto>(`/api/ordenes/${encodeURIComponent(id)}`, {
    method: "PATCH",
    body: input,
  });
}

export function postProgramarOrden(
  id: string,
  input: ProgramarOrdenInput,
): Promise<OrdenListaDto> {
  return apiFetch<OrdenListaDto>(`/api/ordenes/${encodeURIComponent(id)}/programar`, {
    method: "POST",
    body: input,
  });
}

export function postReprogramarOrden(
  id: string,
  input: ReprogramarOrdenInput,
): Promise<OrdenListaDto> {
  return apiFetch<OrdenListaDto>(`/api/ordenes/${encodeURIComponent(id)}/reprogramar`, {
    method: "POST",
    body: input,
  });
}

export function postIniciarOrden(
  id: string,
  input?: IniciarOrdenInput,
): Promise<OrdenListaDto> {
  return apiFetch<OrdenListaDto>(`/api/ordenes/${encodeURIComponent(id)}/iniciar`, {
    method: "POST",
    body: input,
  });
}

export function postFinalizarOrden(
  id: string,
  input: FinalizarOrdenInput = {},
): Promise<OrdenListaDto> {
  return apiFetch<OrdenListaDto>(`/api/ordenes/${encodeURIComponent(id)}/finalizar`, {
    method: "POST",
    body: input,
  });
}

export function postCancelarOrden(id: string): Promise<OrdenListaDto> {
  return apiFetch<OrdenListaDto>(`/api/ordenes/${encodeURIComponent(id)}/cancelar`, {
    method: "POST",
  });
}

export function fetchCobroOrden(id: string): Promise<MovimientoCajaDto | null> {
  return apiFetch<MovimientoCajaDto | null>(`/api/ordenes/${encodeURIComponent(id)}/cobro`);
}

export function fetchEvidenciasOrden(ordenId: string): Promise<EvidenciaDto[]> {
  return apiFetch<EvidenciaDto[]>(`/api/ordenes/${encodeURIComponent(ordenId)}/evidencias`);
}

export async function deleteEvidenciaOrden(ordenId: string, evidenciaId: string): Promise<void> {
  await apiFetch<unknown>(
    `/api/ordenes/${encodeURIComponent(ordenId)}/evidencias/${encodeURIComponent(evidenciaId)}`,
    { method: "DELETE" },
  );
}

export function fetchServiciosActivos(): Promise<ServicioDto[]> {
  return apiFetch<ServicioDto[]>("/api/servicios?activos=true");
}

export function fetchTecnicosActivos(): Promise<TecnicoResumenDto[]> {
  return apiFetch<TecnicoResumenDto[]>("/api/usuarios?rol=TECNICO");
}

import type { ServicioDto } from "@/modules/catalog/contracts";
import type { TecnicoResumenDto } from "@/modules/identity/contracts";
import { apiFetch } from "@/shared/presentation/api-client";
import type {
  CrearOrdenInput,
  FiltrosOrdenes,
  OrdenListaDto,
  OrdenesListResponse,
} from "../contracts";

export function fetchOrdenes(filtros: FiltrosOrdenes = {}): Promise<OrdenesListResponse> {
  const params = new URLSearchParams();
  if (filtros.q?.trim()) params.set("q", filtros.q.trim());
  if (filtros.estado && filtros.estado !== "TODOS") params.set("estado", filtros.estado);
  if (filtros.tecnicoId) params.set("tecnicoId", filtros.tecnicoId);
  if (filtros.soloHoy) params.set("soloHoy", "true");

  const qs = params.toString();
  return apiFetch<OrdenesListResponse>(qs ? `/api/ordenes?${qs}` : "/api/ordenes");
}

export function postCrearOrden(input: CrearOrdenInput): Promise<OrdenListaDto> {
  return apiFetch<OrdenListaDto>("/api/ordenes", {
    method: "POST",
    body: input,
  });
}

export function fetchServiciosActivos(): Promise<ServicioDto[]> {
  return apiFetch<ServicioDto[]>("/api/servicios?activos=true");
}

export function fetchTecnicosActivos(): Promise<TecnicoResumenDto[]> {
  return apiFetch<TecnicoResumenDto[]>("/api/usuarios?rol=TECNICO");
}

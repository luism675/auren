import type { Servicio } from "./service";

export interface CriteriosBusquedaServicios {
  q?: string;
  estado?: "TODOS" | "ACTIVOS" | "INACTIVOS";
  soloCertificado?: boolean;
}

/** Puerto: el dominio define qué necesita, la infraestructura decide cómo. */
export interface ServicioRepository {
  guardar(servicio: Servicio): Promise<void>;
  buscarPorId(id: string): Promise<Servicio | null>;
  buscarPorNombre(nombre: string): Promise<Servicio | null>;
  listar(filtros: CriteriosBusquedaServicios): Promise<Servicio[]>;
}

import type { Servicio } from "./servicio";

/** Puerto: el dominio define qué necesita, la infraestructura decide cómo. */
export interface ServicioRepository {
  guardar(servicio: Servicio): Promise<void>;
  buscarPorId(id: string): Promise<Servicio | null>;
  buscarPorNombre(nombre: string): Promise<Servicio | null>;
  listar(filtros: { soloActivos: boolean }): Promise<Servicio[]>;
}

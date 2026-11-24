import type { OrdenServicio } from "./work-order";

/** Puerto de persistencia para órdenes de servicio. */
export interface OrdenRepository {
  guardar(orden: OrdenServicio): Promise<void>;
  buscarPorId(id: string): Promise<OrdenServicio | null>;
  listarTodas(): Promise<OrdenServicio[]>;
  siguienteNumero(): Promise<number>;
}

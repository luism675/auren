import type { Evidencia } from "./evidence";

/** Puerto de persistencia para evidencias fotográficas de órdenes de servicio. */
export interface EvidenciaRepository {
  guardar(evidencia: Evidencia): Promise<void>;
  buscarPorId(id: string): Promise<Evidencia | null>;
  /** Busca por la ruta interna del archivo (`/api/uploads/evidencias/...`). */
  buscarPorRuta(ruta: string): Promise<Evidencia | null>;
  listarPorOrden(ordenId: string): Promise<Evidencia[]>;
  eliminar(id: string): Promise<void>;
}

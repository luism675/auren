import type { EstadoReferidoDominio, Referido } from "./referral";

export interface CriteriosBusquedaReferidos {
  q?: string;
  estado?: EstadoReferidoDominio | "TODOS";
}

/** Puerto de persistencia para referidos de clientes. */
export interface ReferidoRepository {
  guardar(referido: Referido): Promise<void>;
  buscarPorId(id: string): Promise<Referido | null>;
  listar(filtros: CriteriosBusquedaReferidos): Promise<Referido[]>;
  listarTodos(): Promise<Referido[]>;
}

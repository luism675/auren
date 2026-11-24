import type { Cobro } from "./charge";

/** Puerto de persistencia de cobros y movimientos de caja. */
export interface CobroRepository {
  guardar(cobro: Cobro): Promise<void>;
  buscarPorIdentificador(id: string): Promise<Cobro | null>;
  buscarPorOrdenId(ordenId: string): Promise<Cobro | null>;
  listarTodos(): Promise<Cobro[]>;
}

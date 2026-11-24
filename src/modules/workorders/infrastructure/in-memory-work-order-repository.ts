import { OrdenServicio, type OrdenRecord } from "../domain/work-order";
import type { OrdenRepository } from "../domain/work-order-repository";

/** Solo para tests. */
export class InMemoryOrdenRepository implements OrdenRepository {
  private readonly items = new Map<string, OrdenRecord>();
  private seq = 1000;

  async guardar(orden: OrdenServicio): Promise<void> {
    this.items.set(orden.id, orden.toRecord());
  }

  async buscarPorId(id: string): Promise<OrdenServicio | null> {
    const match = this.items.get(id);
    return match ? OrdenServicio.restaurar(match) : null;
  }

  async listarTodas(): Promise<OrdenServicio[]> {
    return [...this.items.values()].map((record) => OrdenServicio.restaurar(record));
  }

  async siguienteNumero(): Promise<number> {
    this.seq += 1;
    return this.seq;
  }
}

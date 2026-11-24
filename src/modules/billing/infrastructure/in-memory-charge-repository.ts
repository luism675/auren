import { Cobro, type CobroSnapshot } from "../domain/charge";
import type { CobroRepository } from "../domain/charge-repository";

/** Solo para tests. */
export class InMemoryCobroRepository implements CobroRepository {
  private readonly items = new Map<string, CobroSnapshot>();

  async guardar(cobro: Cobro): Promise<void> {
    this.items.set(cobro.id, cobro.toDto());
  }

  async buscarPorIdentificador(id: string): Promise<Cobro | null> {
    const match = [...this.items.values()].find((m) => m.id === id || m.cobroId === id);
    return match ? Cobro.restaurar(match) : null;
  }

  async buscarPorOrdenId(ordenId: string): Promise<Cobro | null> {
    const match = [...this.items.values()].find((m) => m.ordenId === ordenId);
    return match ? Cobro.restaurar(match) : null;
  }

  async listarTodos(): Promise<Cobro[]> {
    return [...this.items.values()].map((snap) => Cobro.restaurar(snap));
  }
}

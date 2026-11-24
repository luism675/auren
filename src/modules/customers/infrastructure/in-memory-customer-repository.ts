import type { Sede } from "../domain/branch";
import { Cliente, type ClienteSnapshot } from "../domain/customer";
import type { ClienteRepository } from "../domain/customer-repository";

function cloneSnapshot(c: ClienteSnapshot): ClienteSnapshot {
  return { ...c, sedes: c.sedes.map((s) => ({ ...s })) };
}

function soloDigitos(valor: string): string {
  return valor.replace(/\D/g, "");
}

/** Solo para tests. */
export class InMemoryClienteRepository implements ClienteRepository {
  private readonly items = new Map<string, ClienteSnapshot>();

  async guardar(cliente: Cliente): Promise<void> {
    this.items.set(cliente.id, cloneSnapshot(cliente.toDto()));
  }

  async buscarPorId(id: string): Promise<Cliente | null> {
    const match = this.items.get(id);
    return match ? Cliente.restaurar(cloneSnapshot(match)) : null;
  }

  async buscarPorSedeId(sedeId: string): Promise<{ cliente: Cliente; sede: Sede } | null> {
    for (const snap of this.items.values()) {
      if (snap.sedes.some((s) => s.id === sedeId)) {
        const cliente = Cliente.restaurar(cloneSnapshot(snap));
        const sede = cliente.buscarSede(sedeId);
        if (sede) return { cliente, sede };
      }
    }
    return null;
  }

  async listarTodos(): Promise<Cliente[]> {
    return [...this.items.values()].map((snap) => Cliente.restaurar(cloneSnapshot(snap)));
  }

  async existePorTelefono(telefono: string): Promise<boolean> {
    const digits = soloDigitos(telefono);
    if (!digits) return false;
    return [...this.items.values()].some((c) => soloDigitos(c.telefono) === digits);
  }
}

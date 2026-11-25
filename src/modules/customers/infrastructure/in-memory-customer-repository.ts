import type { Sede } from "../domain/branch";
import { Cliente, type ClienteSnapshot } from "../domain/customer";
import type { ClienteRepository } from "../domain/customer-repository";

interface StoredCliente {
  snapshot: ClienteSnapshot;
  deletedAt: string | null;
}

function cloneSnapshot(c: ClienteSnapshot): ClienteSnapshot {
  return { ...c, sedes: c.sedes.map((s) => ({ ...s })) };
}

function soloDigitos(valor: string): string {
  return valor.replace(/\D/g, "");
}

/** Solo para tests. */
export class InMemoryClienteRepository implements ClienteRepository {
  private readonly items = new Map<string, StoredCliente>();

  async guardar(cliente: Cliente): Promise<void> {
    this.items.set(cliente.id, {
      snapshot: cloneSnapshot(cliente.toDto()),
      deletedAt: cliente.deletedAt,
    });
  }

  async buscarPorId(id: string): Promise<Cliente | null> {
    const match = this.items.get(id);
    if (!match || match.deletedAt !== null) return null;
    return Cliente.restaurar(cloneSnapshot(match.snapshot), null);
  }

  async buscarPorSedeId(sedeId: string): Promise<{ cliente: Cliente; sede: Sede } | null> {
    for (const entry of this.items.values()) {
      if (entry.snapshot.sedes.some((s) => s.id === sedeId)) {
        const cliente = Cliente.restaurar(cloneSnapshot(entry.snapshot), entry.deletedAt);
        const sede = cliente.buscarSede(sedeId);
        if (sede) return { cliente, sede };
      }
    }
    return null;
  }

  async listarTodos(): Promise<Cliente[]> {
    return [...this.items.values()]
      .filter((entry) => entry.deletedAt === null)
      .map((entry) => Cliente.restaurar(cloneSnapshot(entry.snapshot), null));
  }

  async existePorTelefono(telefono: string): Promise<boolean> {
    const digits = soloDigitos(telefono);
    if (!digits) return false;
    return [...this.items.values()].some(
      (entry) => entry.deletedAt === null && soloDigitos(entry.snapshot.telefono) === digits,
    );
  }

  async listarCodigosReferido(): Promise<string[]> {
    return [...this.items.values()].map((entry) => entry.snapshot.codigoReferido);
  }
}

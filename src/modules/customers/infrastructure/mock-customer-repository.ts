import type { Sede } from "../domain/branch";
import { Cliente, type ClienteSnapshot } from "../domain/customer";
import type { ClienteRepository } from "../domain/customer-repository";
import { SEED_CLIENTES } from "./customer-seed";

const globalStore = globalThis as unknown as {
  __aurenClientesRepo?: Map<string, ClienteSnapshot>;
};

function cloneSnapshot(c: ClienteSnapshot): ClienteSnapshot {
  return { ...c, sedes: c.sedes.map((s) => ({ ...s })) };
}

function getStore(): Map<string, ClienteSnapshot> {
  if (!globalStore.__aurenClientesRepo) {
    globalStore.__aurenClientesRepo = new Map(
      SEED_CLIENTES.map((c) => [c.id, cloneSnapshot(c)] as const),
    );
  }
  return globalStore.__aurenClientesRepo;
}

function soloDigitos(valor: string): string {
  return valor.replace(/\D/g, "");
}

/** Adaptador de demostración: mismo puerto que el repositorio de Prisma. */
export class MockClienteRepository implements ClienteRepository {
  async guardar(cliente: Cliente): Promise<void> {
    getStore().set(cliente.id, cloneSnapshot(cliente.toDto()));
  }

  async buscarPorId(id: string): Promise<Cliente | null> {
    const match = getStore().get(id);
    return match ? Cliente.restaurar(cloneSnapshot(match)) : null;
  }

  async buscarPorSedeId(sedeId: string): Promise<{ cliente: Cliente; sede: Sede } | null> {
    for (const snap of getStore().values()) {
      if (snap.sedes.some((s) => s.id === sedeId)) {
        const cliente = Cliente.restaurar(cloneSnapshot(snap));
        const sede = cliente.buscarSede(sedeId);
        if (sede) return { cliente, sede };
      }
    }
    return null;
  }

  async listarTodos(): Promise<Cliente[]> {
    return [...getStore().values()].map((snap) => Cliente.restaurar(cloneSnapshot(snap)));
  }

  async existePorTelefono(telefono: string): Promise<boolean> {
    const digits = soloDigitos(telefono);
    if (!digits) return false;
    return [...getStore().values()].some((c) => soloDigitos(c.telefono) === digits);
  }
}

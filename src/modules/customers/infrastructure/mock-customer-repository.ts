import type { Sede } from "../domain/branch";
import { Cliente, type ClienteSnapshot } from "../domain/customer";
import type { ClienteRepository } from "../domain/customer-repository";
import { SEED_CLIENTES } from "./customer-seed";

interface StoredCliente {
  snapshot: ClienteSnapshot;
  deletedAt: string | null;
}

const globalStore = globalThis as unknown as {
  __aurenClientesRepoV2?: Map<string, StoredCliente>;
};

function cloneSnapshot(c: ClienteSnapshot): ClienteSnapshot {
  return { ...c, sedes: c.sedes.map((s) => ({ ...s })) };
}

function getStore(): Map<string, StoredCliente> {
  if (!globalStore.__aurenClientesRepoV2) {
    globalStore.__aurenClientesRepoV2 = new Map(
      SEED_CLIENTES.map((c) => [c.id, { snapshot: cloneSnapshot(c), deletedAt: null }] as const),
    );
  }
  return globalStore.__aurenClientesRepoV2;
}

function soloDigitos(valor: string): string {
  return valor.replace(/\D/g, "");
}

/** Adaptador de demostración: mismo puerto que el repositorio de Prisma. */
export class MockClienteRepository implements ClienteRepository {
  async guardar(cliente: Cliente): Promise<void> {
    getStore().set(cliente.id, {
      snapshot: cloneSnapshot(cliente.toDto()),
      deletedAt: cliente.deletedAt,
    });
  }

  async buscarPorId(id: string): Promise<Cliente | null> {
    const match = getStore().get(id);
    if (!match || match.deletedAt !== null) return null;
    return Cliente.restaurar(cloneSnapshot(match.snapshot), null);
  }

  async buscarPorSedeId(sedeId: string): Promise<{ cliente: Cliente; sede: Sede } | null> {
    for (const entry of getStore().values()) {
      if (entry.snapshot.sedes.some((s) => s.id === sedeId)) {
        const cliente = Cliente.restaurar(cloneSnapshot(entry.snapshot), entry.deletedAt);
        const sede = cliente.buscarSede(sedeId);
        if (sede) return { cliente, sede };
      }
    }
    return null;
  }

  async listarTodos(): Promise<Cliente[]> {
    return [...getStore().values()]
      .filter((entry) => entry.deletedAt === null)
      .map((entry) => Cliente.restaurar(cloneSnapshot(entry.snapshot), null));
  }

  async existePorTelefono(telefono: string): Promise<boolean> {
    const digits = soloDigitos(telefono);
    if (!digits) return false;
    return [...getStore().values()].some(
      (entry) => entry.deletedAt === null && soloDigitos(entry.snapshot.telefono) === digits,
    );
  }

  async listarCodigosReferido(): Promise<string[]> {
    return [...getStore().values()].map((entry) => entry.snapshot.codigoReferido);
  }
}

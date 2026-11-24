import { OrdenServicio, type OrdenRecord } from "../domain/work-order";
import type { OrdenRepository } from "../domain/work-order-repository";
import { buildSeedOrdenes } from "./work-order-seed";

const globalStore = globalThis as unknown as {
  __aurenOrdenesRepo?: Map<string, OrdenRecord>;
  __aurenOrdenesSeq?: number;
};

function getStore(): Map<string, OrdenRecord> {
  if (!globalStore.__aurenOrdenesRepo) {
    const seed = buildSeedOrdenes();
    globalStore.__aurenOrdenesRepo = new Map(seed.map((o) => [o.id, { ...o }] as const));
    globalStore.__aurenOrdenesSeq = 1016;
  }
  return globalStore.__aurenOrdenesRepo;
}

/** Adaptador de demostración: mismo puerto que el repositorio de Prisma. */
export class MockOrdenRepository implements OrdenRepository {
  async guardar(orden: OrdenServicio): Promise<void> {
    getStore().set(orden.id, orden.toRecord());
  }

  async buscarPorId(id: string): Promise<OrdenServicio | null> {
    const match = getStore().get(id);
    return match ? OrdenServicio.restaurar(match) : null;
  }

  async listarTodas(): Promise<OrdenServicio[]> {
    return [...getStore().values()].map((record) => OrdenServicio.restaurar(record));
  }

  async siguienteNumero(): Promise<number> {
    getStore();
    const actual = globalStore.__aurenOrdenesSeq ?? 1016;
    globalStore.__aurenOrdenesSeq = actual + 1;
    return actual;
  }
}

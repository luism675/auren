import { Cobro, type CobroSnapshot } from "../domain/charge";
import type { CobroRepository } from "../domain/charge-repository";
import { buildSeedCobros } from "./charge-seed";

const globalStore = globalThis as unknown as {
  __aurenCobrosRepoV2?: Map<string, CobroSnapshot>;
};

function getStore(): Map<string, CobroSnapshot> {
  if (!globalStore.__aurenCobrosRepoV2) {
    const seed = buildSeedCobros();
    globalStore.__aurenCobrosRepoV2 = new Map(seed.map((c) => [c.id, { ...c }] as const));
  }
  return globalStore.__aurenCobrosRepoV2;
}

/** Adaptador de demostración: mismo puerto que el repositorio de Prisma. */
export class MockCobroRepository implements CobroRepository {
  async guardar(cobro: Cobro): Promise<void> {
    getStore().set(cobro.id, cobro.toDto());
  }

  async buscarPorIdentificador(id: string): Promise<Cobro | null> {
    const match = [...getStore().values()].find((m) => m.id === id || m.cobroId === id);
    return match ? Cobro.restaurar(match) : null;
  }

  async buscarPorOrdenId(ordenId: string): Promise<Cobro | null> {
    const match = [...getStore().values()].find((m) => m.ordenId === ordenId);
    return match ? Cobro.restaurar(match) : null;
  }

  async listarTodos(): Promise<Cobro[]> {
    return [...getStore().values()].map((snap) => Cobro.restaurar(snap));
  }
}

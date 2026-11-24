import { Sesion, type SesionProps } from "../domain/session";
import type { SesionRepository } from "../domain/session-repository";

const globalStore = globalThis as unknown as {
  __aurenSesionesRepo?: Map<string, SesionProps>;
};

function getStore(): Map<string, SesionProps> {
  globalStore.__aurenSesionesRepo ??= new Map();
  return globalStore.__aurenSesionesRepo;
}

/** Adaptador de demostración: sobrevive al hot reload gracias a globalThis. */
export class MockSesionRepository implements SesionRepository {
  async guardar(sesion: Sesion): Promise<void> {
    getStore().set(sesion.id, sesion.toPersistence());
  }

  async buscarPorTokenHash(tokenHash: string): Promise<Sesion | null> {
    const match = [...getStore().values()].find((item) => item.tokenHash === tokenHash);
    return match ? Sesion.restaurar(match) : null;
  }

  async buscarPorId(id: string): Promise<Sesion | null> {
    const match = getStore().get(id);
    return match ? Sesion.restaurar(match) : null;
  }

  async revocarPorUsuarioId(usuarioId: string): Promise<void> {
    for (const [id, item] of getStore().entries()) {
      if (item.usuarioId === usuarioId && !item.revocada) {
        getStore().set(id, { ...item, revocada: true });
      }
    }
  }
}

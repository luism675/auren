import { Sesion, type SesionProps } from "../domain/session";
import type { SesionRepository } from "../domain/session-repository";

/** Solo para tests. */
export class InMemorySesionRepository implements SesionRepository {
  private readonly items = new Map<string, SesionProps>();

  async guardar(sesion: Sesion): Promise<void> {
    this.items.set(sesion.id, sesion.toPersistence());
  }

  async buscarPorTokenHash(tokenHash: string): Promise<Sesion | null> {
    const match = [...this.items.values()].find((item) => item.tokenHash === tokenHash);
    return match ? Sesion.restaurar(match) : null;
  }

  async buscarPorId(id: string): Promise<Sesion | null> {
    const match = this.items.get(id);
    return match ? Sesion.restaurar(match) : null;
  }

  async revocarPorUsuarioId(usuarioId: string): Promise<void> {
    const ahora = new Date();
    for (const [id, item] of this.items.entries()) {
      if (item.usuarioId === usuarioId && !item.revocada) {
        this.items.set(id, { ...item, revocada: true, cerradaEn: ahora });
      }
    }
  }
}

import { Portal, type PortalSnapshot } from "../domain/portal";
import type { PortalRepository } from "../domain/portal-repository";

/** Solo para tests. Cumple el mismo contrato que el repositorio de Prisma. */
export class InMemoryPortalRepository implements PortalRepository {
  private readonly items = new Map<string, PortalSnapshot>();
  private nextRequestNumber: number;

  constructor(
    initialPortals: PortalSnapshot[] = [],
    initialRequestNumber = 1020,
  ) {
    this.nextRequestNumber = initialRequestNumber;
    for (const item of initialPortals) {
      this.items.set(item.token, Portal.restaurar(item).toDto());
    }
  }

  async buscarPorToken(token: string): Promise<Portal | null> {
    const match = this.items.get(token.trim());
    return match ? Portal.restaurar(match) : null;
  }

  async guardar(portal: Portal): Promise<void> {
    this.items.set(portal.token, portal.toDto());
  }

  async siguienteNumeroSolicitud(): Promise<number> {
    const current = this.nextRequestNumber;
    this.nextRequestNumber += 1;
    return current;
  }
}

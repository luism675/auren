import { Portal, type PortalSnapshot } from "../domain/portal";
import type { PortalRepository } from "../domain/portal-repository";
import { INITIAL_SOLICITUD_NUMERO, buildSeedPortals } from "./portal-seed";

const globalStore = globalThis as unknown as {
  __aurenPortalRepo?: Map<string, PortalSnapshot>;
  __aurenPortalSolicitudNum?: number;
};

function getStore(): Map<string, PortalSnapshot> {
  if (!globalStore.__aurenPortalRepo) {
    globalStore.__aurenPortalRepo = new Map(
      buildSeedPortals().map((item) => [item.token, item] as const),
    );
    globalStore.__aurenPortalSolicitudNum = INITIAL_SOLICITUD_NUMERO;
  }
  return globalStore.__aurenPortalRepo;
}

/** Adaptador de demostración: mismo puerto que el repositorio de Prisma. */
export class MockPortalRepository implements PortalRepository {
  async buscarPorToken(token: string): Promise<Portal | null> {
    const match = getStore().get(token.trim());
    return match ? Portal.restaurar(match) : null;
  }

  async guardar(portal: Portal): Promise<void> {
    getStore().set(portal.token, portal.toDto());
  }

  async siguienteNumeroSolicitud(): Promise<number> {
    getStore();
    const actual =
      globalStore.__aurenPortalSolicitudNum ?? INITIAL_SOLICITUD_NUMERO;
    globalStore.__aurenPortalSolicitudNum = actual + 1;
    return actual;
  }
}

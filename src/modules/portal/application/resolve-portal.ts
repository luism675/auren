import { UnauthorizedError } from "@/shared/domain/errors";
import type { Portal } from "../domain/portal";
import type { PortalRepository } from "../domain/portal-repository";

export async function obtenerPortalPorToken(
  repo: PortalRepository,
  token: string,
): Promise<Portal> {
  const portal = await repo.buscarPorToken(token);
  if (!portal) {
    throw new UnauthorizedError(
      "Este enlace ya no está disponible. Solicite uno nuevo a la empresa para consultar su historial.",
    );
  }
  return portal;
}

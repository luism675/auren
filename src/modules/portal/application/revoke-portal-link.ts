import type { Actor } from "@/shared/application/actor";
import type { Clock } from "@/shared/application/clock";
import { ForbiddenError, NotFoundError } from "@/shared/domain/errors";
import type { PortalTokenRepository } from "../domain/portal-token-repository";

export class RevocarEnlacePortal {
  constructor(
    private readonly tokens: PortalTokenRepository,
    private readonly clock: Clock,
  ) {}

  async ejecutar(tokenId: string, actor: Actor): Promise<void> {
    if (actor.rol !== "ADMIN" && actor.rol !== "ASESOR") {
      throw new ForbiddenError("No tienes permisos para revocar enlaces del portal");
    }

    const existente = await this.tokens.buscarPorId(tokenId);
    if (!existente) {
      throw new NotFoundError("Enlace del portal no encontrado");
    }

    if (existente.revocadoEn === null) {
      await this.tokens.revocar(tokenId, this.clock.ahora());
    }
  }
}

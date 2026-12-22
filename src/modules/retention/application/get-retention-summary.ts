import type { Actor } from "@/shared/application/actor";
import { ForbiddenError } from "@/shared/domain/errors";
import type { RetencionResumenDto } from "../contracts";
import type { RetencionResumenRepository } from "../domain/retention-summary";

export function assertCanManageRetention(actor: Actor): void {
  if (actor.rol !== "ADMIN" && actor.rol !== "ASESOR") {
    throw new ForbiddenError("No tienes permisos para acceder al módulo de retención");
  }
}

export class ObtenerResumenRetencion {
  constructor(private readonly repo: RetencionResumenRepository) {}

  async ejecutar(actor: Actor): Promise<RetencionResumenDto> {
    assertCanManageRetention(actor);
    return this.repo.obtener();
  }
}

import type { Actor } from "@/shared/application/actor";
import { ForbiddenError } from "@/shared/domain/errors";
import type { RetencionResumenDto } from "../contracts";
import type { ClientePorVencerRepository } from "../domain/expiring-client-repository";
import type { ValoracionRepository } from "../domain/rating-repository";
import type { ReferidoRepository } from "../domain/referral-repository";
import { calcularResumenRetencion } from "../domain/retention-summary";

export function assertCanManageRetention(actor: Actor): void {
  if (actor.rol !== "ADMIN" && actor.rol !== "ASESOR") {
    throw new ForbiddenError("No tienes permisos para acceder al módulo de retención");
  }
}

export async function obtenerResumenRetencion(
  porVencerRepo: ClientePorVencerRepository,
  valoracionesRepo: ValoracionRepository,
  referidosRepo: ReferidoRepository,
): Promise<RetencionResumenDto> {
  const [porVencer, valoraciones, referidos] = await Promise.all([
    porVencerRepo.listarTodos(),
    valoracionesRepo.listarTodas(),
    referidosRepo.listarTodos(),
  ]);

  return calcularResumenRetencion(porVencer, valoraciones, referidos);
}

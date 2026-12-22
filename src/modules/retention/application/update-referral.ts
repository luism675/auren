import type { Actor } from "@/shared/application/actor";
import { NotFoundError } from "@/shared/domain/errors";
import type { ActualizarReferidoDto, ReferidoDto } from "../contracts";
import type { ReferidoRepository } from "../domain/referral-repository";
import { assertCanManageRetention } from "./get-retention-summary";

export class ActualizarReferido {
  constructor(private readonly repo: ReferidoRepository) {}

  /** Devuelve el estado anterior y el nuevo para dejar constancia del cambio. */
  async ejecutar(
    id: string,
    dto: ActualizarReferidoDto,
    actor: Actor,
  ): Promise<{ antes: ReferidoDto; despues: ReferidoDto }> {
    assertCanManageRetention(actor);

    const referido = await this.repo.buscarPorId(id);
    if (!referido) {
      throw new NotFoundError("No encontramos el referido indicado");
    }

    const antes = referido.toDto();
    referido.actualizar(dto);
    await this.repo.guardar(referido);
    return { antes, despues: referido.toDto() };
  }
}

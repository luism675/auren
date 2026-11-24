import type { Actor } from "@/shared/application/actor";
import type { Clock } from "@/shared/application/clock";
import { NotFoundError } from "@/shared/domain/errors";
import type { ValoracionDto } from "../contracts";
import type { ValoracionRepository } from "../domain/rating-repository";
import { assertCanManageRetention } from "./get-retention-summary";

export class AtenderValoracion {
  constructor(
    private readonly repo: ValoracionRepository,
    private readonly clock: Clock,
  ) {}

  async ejecutar(id: string, actor: Actor): Promise<ValoracionDto> {
    assertCanManageRetention(actor);

    const valoracion = await this.repo.buscarPorId(id);
    if (!valoracion) {
      throw new NotFoundError("No encontramos la valoración indicada");
    }

    valoracion.marcarAtendida(this.clock.ahora().toISOString());
    await this.repo.guardar(valoracion);
    return valoracion.toDto();
  }
}

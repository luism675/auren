import type { Actor } from "@/shared/application/actor";
import { ForbiddenError, NotFoundError } from "@/shared/domain/errors";
import type { MovimientoCajaDto } from "../contracts";
import type { CobroRepository } from "../domain/charge-repository";
import { aMovimientoCajaDto } from "./charge-mapper";

/** Consulta un movimiento de caja por el id del cobro o, si aún no hay cobro, por el de la orden. */
export class ObtenerMovimientoCaja {
  constructor(private readonly repo: CobroRepository) {}

  async ejecutar(id: string, actor: Actor): Promise<MovimientoCajaDto> {
    if (actor.rol !== "ADMIN" && actor.rol !== "ASESOR") {
      throw new ForbiddenError("No tienes permisos para consultar cobros");
    }

    const cobro = await this.repo.buscarPorIdentificador(id);
    if (!cobro) throw new NotFoundError("No encontramos el cobro indicado");
    return aMovimientoCajaDto(cobro.toDto());
  }
}

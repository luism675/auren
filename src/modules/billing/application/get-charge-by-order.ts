import type { Actor } from "@/shared/application/actor";
import { ForbiddenError } from "@/shared/domain/errors";
import type { MovimientoCajaDto } from "../contracts";
import type { CobroRepository } from "../domain/charge-repository";
import { aMovimientoCajaDto } from "./charge-mapper";

/** Consulta el cobro o movimiento de caja asociado a una orden de servicio. */
export class ObtenerCobroPorOrden {
  constructor(private readonly repo: CobroRepository) {}

  async ejecutar(ordenId: string, actor: Actor): Promise<MovimientoCajaDto | null> {
    if (actor.rol !== "ADMIN" && actor.rol !== "ASESOR") {
      throw new ForbiddenError("No tienes permisos para consultar cobros");
    }

    const cobro =
      (await this.repo.buscarPorOrdenId(ordenId)) ??
      (await this.repo.buscarPorIdentificador(ordenId));

    return cobro ? aMovimientoCajaDto(cobro.toDto()) : null;
  }
}

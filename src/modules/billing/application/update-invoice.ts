import type { Actor } from "@/shared/application/actor";
import { ForbiddenError, NotFoundError } from "@/shared/domain/errors";
import type { ActualizarFacturaDto, MovimientoCajaDto } from "../contracts";
import type { CobroRepository } from "../domain/charge-repository";
import { aMovimientoCajaDto } from "./charge-mapper";

export class ActualizarNumeroFactura {
  constructor(private readonly repo: CobroRepository) {}

  async ejecutar(
    id: string,
    dto: ActualizarFacturaDto,
    actor: Actor,
  ): Promise<MovimientoCajaDto> {
    if (actor.rol !== "ADMIN" && actor.rol !== "ASESOR") {
      throw new ForbiddenError("No tienes permisos para actualizar facturas");
    }

    const cobro = await this.repo.buscarPorIdentificador(id);
    if (!cobro) {
      throw new NotFoundError("No encontramos el cobro indicado");
    }

    cobro.actualizarNumeroFactura(dto.numeroFactura);
    await this.repo.guardar(cobro);
    return aMovimientoCajaDto(cobro.toDto());
  }
}

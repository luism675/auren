import type { Actor } from "@/shared/application/actor";
import type { FileStorage } from "@/shared/application/file-storage";
import { ForbiddenError, NotFoundError } from "@/shared/domain/errors";
import type { MovimientoCajaDto } from "../contracts";
import type { CobroRepository } from "../domain/charge-repository";
import { aMovimientoCajaDto } from "./charge-mapper";

export class EliminarFacturaFoto {
  constructor(
    private readonly repo: CobroRepository,
    private readonly storage?: FileStorage,
  ) {}

  async ejecutar(
    id: string,
    comprobanteId: string,
    actor: Actor,
  ): Promise<MovimientoCajaDto> {
    if (actor.rol !== "ADMIN" && actor.rol !== "ASESOR") {
      throw new ForbiddenError("No tienes permisos para eliminar comprobantes");
    }

    const cobro = await this.repo.buscarPorIdentificador(id);
    if (!cobro) {
      throw new NotFoundError("No encontramos el cobro indicado");
    }

    const eliminado = cobro.eliminarComprobante(comprobanteId);
    if (!eliminado) {
      throw new NotFoundError("No encontramos el comprobante indicado");
    }

    await this.repo.guardar(cobro);

    if (this.storage) {
      await this.storage.eliminar(eliminado.ruta);
    }

    return aMovimientoCajaDto(cobro.toDto());
  }
}

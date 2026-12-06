import type { Actor } from "@/shared/application/actor";
import { ForbiddenError, NotFoundError } from "@/shared/domain/errors";
import type { OrdenListaDto } from "../contracts";
import type { OrdenRepository } from "../domain/work-order-repository";
import { hidratarOrden, type HidratacionOrdenDeps } from "./hydrate-order";

/** Cancela una orden de servicio abierta. */
export class CancelarOrden {
  constructor(
    private readonly repo: OrdenRepository,
    private readonly deps: HidratacionOrdenDeps,
  ) {}

  async ejecutar(id: string, actor: Actor): Promise<OrdenListaDto> {
    if (actor.rol !== "ADMIN" && actor.rol !== "ASESOR") {
      throw new ForbiddenError("No tienes permisos para cancelar citas");
    }

    const orden = await this.repo.buscarPorId(id);
    if (!orden) {
      throw new NotFoundError("La orden de servicio no existe");
    }

    orden.cancelar();
    await this.repo.guardar(orden);
    return hidratarOrden(orden.toRecord(), this.deps);
  }
}

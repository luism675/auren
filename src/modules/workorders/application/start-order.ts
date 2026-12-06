import type { Actor } from "@/shared/application/actor";
import type { Clock } from "@/shared/application/clock";
import { ForbiddenError, NotFoundError } from "@/shared/domain/errors";
import type { OrdenListaDto } from "../contracts";
import type { OrdenRepository } from "../domain/work-order-repository";
import { hidratarOrden, type HidratacionOrdenDeps } from "./hydrate-order";

/** Inicia la ejecución de una orden de servicio asignada. */
export class IniciarOrden {
  constructor(
    private readonly repo: OrdenRepository,
    private readonly deps: HidratacionOrdenDeps,
    private readonly clock: Clock,
  ) {}

  async ejecutar(id: string, actor: Actor): Promise<OrdenListaDto> {
    if (actor.rol !== "ADMIN" && actor.rol !== "ASESOR" && actor.rol !== "TECNICO") {
      throw new ForbiddenError("No tienes permisos para iniciar órdenes");
    }

    const orden = await this.repo.buscarPorId(id);
    if (!orden) {
      throw new NotFoundError("La orden de servicio no existe");
    }

    if (actor.rol === "TECNICO" && !orden.perteneceATecnico(actor.id)) {
      throw new ForbiddenError("No tienes permisos para iniciar esta orden");
    }

    orden.iniciar(this.clock.ahora());
    await this.repo.guardar(orden);
    return hidratarOrden(orden.toRecord(), this.deps);
  }
}

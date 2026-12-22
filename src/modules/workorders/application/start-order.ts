import type { Actor } from "@/shared/application/actor";
import type { Clock } from "@/shared/application/clock";
import { ForbiddenError, NotFoundError, ValidationError } from "@/shared/domain/errors";
import type { IniciarOrdenDto, OrdenListaDto } from "../contracts";
import type { OrdenRepository } from "../domain/work-order-repository";
import { hidratarOrden, type HidratacionOrdenDeps } from "./hydrate-order";

/** Inicia la ejecución de una orden de servicio asignada. */
export class IniciarOrden {
  constructor(
    private readonly repo: OrdenRepository,
    private readonly deps: HidratacionOrdenDeps,
    private readonly clock: Clock,
  ) {}

  async ejecutar(id: string, actor: Actor, dto?: IniciarOrdenDto): Promise<OrdenListaDto> {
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

    if (orden.estado === "EN_EJECUCION" || orden.estado === "COMPLETADA") {
      return hidratarOrden(orden.toRecord(), this.deps);
    }

    const fechaInicio = dto?.ocurridoEn ? new Date(dto.ocurridoEn) : this.clock.ahora();
    if (Number.isNaN(fechaInicio.getTime())) {
      throw new ValidationError("Ingresa una fecha y hora válida");
    }

    orden.iniciar(fechaInicio, dto?.ubicacion ?? null);
    await this.repo.guardar(orden);
    return hidratarOrden(orden.toRecord(), this.deps);
  }
}

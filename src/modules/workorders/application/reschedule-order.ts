import type { Actor } from "@/shared/application/actor";
import { parseFechaColombia } from "@/shared/domain/bogota-date";
import { ForbiddenError, NotFoundError, ValidationError } from "@/shared/domain/errors";
import type { OrdenListaDto, ReprogramarOrdenDto } from "../contracts";
import type { OrdenRepository } from "../domain/work-order-repository";
import { hidratarOrden, type HidratacionOrdenDeps } from "./hydrate-order";

/** Reprograma una cita confirmada a una nueva fecha y hora. */
export class ReprogramarOrden {
  constructor(
    private readonly repo: OrdenRepository,
    private readonly deps: HidratacionOrdenDeps,
  ) {}

  async ejecutar(id: string, dto: ReprogramarOrdenDto, actor: Actor): Promise<OrdenListaDto> {
    if (actor.rol !== "ADMIN" && actor.rol !== "ASESOR") {
      throw new ForbiddenError("No tienes permisos para reprogramar citas");
    }

    const orden = await this.repo.buscarPorId(id);
    if (!orden) {
      throw new NotFoundError("La orden de servicio no existe");
    }

    const fecha = parseFechaColombia(dto.fechaProgramada);
    if (!fecha) {
      throw new ValidationError("La fecha programada no es válida");
    }

    const servicio = await this.deps.servicios.obtener(orden.servicioId);
    orden.reprogramar(fecha, servicio?.frecuenciaRefuerzoDias ?? null);

    await this.repo.guardar(orden);
    return hidratarOrden(orden.toRecord(), this.deps);
  }
}

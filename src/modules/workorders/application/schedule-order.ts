import type { Actor } from "@/shared/application/actor";
import { parseFechaColombia } from "@/shared/domain/bogota-date";
import { ForbiddenError, NotFoundError, ValidationError } from "@/shared/domain/errors";
import type { OrdenListaDto, ProgramarOrdenDto } from "../contracts";
import type { OrdenRepository } from "../domain/work-order-repository";
import { hidratarOrden, type HidratacionOrdenDeps } from "./hydrate-order";

/** Confirma una cita estableciendo su fecha y hora programada. */
export class ProgramarOrden {
  constructor(
    private readonly repo: OrdenRepository,
    private readonly deps: HidratacionOrdenDeps,
  ) {}

  async ejecutar(id: string, dto: ProgramarOrdenDto, actor: Actor): Promise<OrdenListaDto> {
    if (actor.rol !== "ADMIN" && actor.rol !== "ASESOR") {
      throw new ForbiddenError("No tienes permisos para confirmar citas");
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
    orden.programar(fecha, servicio?.frecuenciaRefuerzoDias ?? null);

    await this.repo.guardar(orden);
    return hidratarOrden(orden.toRecord(), this.deps);
  }
}

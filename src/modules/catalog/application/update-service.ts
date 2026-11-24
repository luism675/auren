import type { Actor } from "@/shared/application/actor";
import { ConflictError, ForbiddenError, NotFoundError } from "@/shared/domain/errors";
import type { ActualizarServicioDto, ServicioDto } from "../contracts";
import type { ServicioRepository } from "../domain/service-repository";

export class ActualizarServicio {
  constructor(private readonly repo: ServicioRepository) {}

  async ejecutar(
    id: string,
    dto: ActualizarServicioDto,
    actor: Actor,
  ): Promise<ServicioDto> {
    if (actor.rol !== "ADMIN") {
      throw new ForbiddenError("Solo un administrador puede editar servicios");
    }

    const servicio = await this.repo.buscarPorId(id);
    if (!servicio) {
      throw new NotFoundError("No encontramos el servicio indicado");
    }

    if (dto.nombre !== undefined) {
      const limpio = dto.nombre.trim();
      const existente = await this.repo.buscarPorNombre(limpio);
      if (existente && existente.id !== id) {
        throw new ConflictError(`Ya existe otro servicio llamado "${limpio}"`);
      }
    }

    servicio.actualizar(dto);
    await this.repo.guardar(servicio);
    return servicio.toDto();
  }
}

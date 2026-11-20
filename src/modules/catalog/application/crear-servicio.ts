import { ConflictError, ForbiddenError } from "@/shared/domain/errors";
import type { Actor } from "@/shared/application/actor";
import type { IdGenerator } from "@/shared/application/id-generator";
import type { CrearServicioDto, ServicioDto } from "../contracts";
import { Servicio } from "../domain/servicio";
import type { ServicioRepository } from "../domain/servicio-repository";

export class CrearServicio {
  constructor(
    private readonly repo: ServicioRepository,
    private readonly ids: IdGenerator,
  ) {}

  async ejecutar(dto: CrearServicioDto, actor: Actor): Promise<ServicioDto> {
    if (actor.rol !== "ADMIN") throw new ForbiddenError("Solo un administrador puede crear servicios");

    if (await this.repo.buscarPorNombre(dto.nombre)) {
      throw new ConflictError(`Ya existe un servicio llamado "${dto.nombre}"`);
    }

    const servicio = Servicio.crear({ id: this.ids.nuevo(), ...dto });
    await this.repo.guardar(servicio);
    return servicio.toDto();
  }
}

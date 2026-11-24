import type { Actor } from "@/shared/application/actor";
import { ForbiddenError } from "@/shared/domain/errors";
import type { FiltrosServicios, ServicioDto } from "../contracts";
import type { ServicioRepository } from "../domain/service-repository";

export class ListarServicios {
  constructor(private readonly repo: ServicioRepository) {}

  async ejecutar(filtros: FiltrosServicios, actor: Actor): Promise<ServicioDto[]> {
    if (actor.rol !== "ADMIN" && actor.rol !== "ASESOR" && actor.rol !== "TECNICO") {
      throw new ForbiddenError("No tienes permisos para consultar el catálogo de servicios");
    }

    const items = await this.repo.listar(filtros);
    return items.map((servicio) => servicio.toDto());
  }
}

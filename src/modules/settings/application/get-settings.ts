import type { Actor } from "@/shared/application/actor";
import { ForbiddenError } from "@/shared/domain/errors";
import type { ConfiguracionEmpresaDto } from "../contracts";
import type { ConfiguracionRepository } from "../domain/company-settings-repository";

export class ObtenerConfiguracion {
  constructor(private readonly repo: ConfiguracionRepository) {}

  async ejecutar(actor: Actor): Promise<ConfiguracionEmpresaDto> {
    if (actor.rol !== "ADMIN" && actor.rol !== "ASESOR" && actor.rol !== "TECNICO") {
      throw new ForbiddenError("No tienes permisos para consultar la configuración");
    }

    const config = await this.repo.obtener();
    return config.toDto();
  }
}

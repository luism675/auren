import type { Actor } from "@/shared/application/actor";
import type { Clock } from "@/shared/application/clock";
import { ForbiddenError } from "@/shared/domain/errors";
import type { ActualizarConfiguracionDto, ConfiguracionEmpresaDto } from "../contracts";
import type { ConfiguracionRepository } from "../domain/company-settings-repository";

export class ActualizarConfiguracion {
  constructor(
    private readonly repo: ConfiguracionRepository,
    private readonly clock: Clock,
  ) {}

  async ejecutar(
    dto: ActualizarConfiguracionDto,
    actor: Actor,
  ): Promise<ConfiguracionEmpresaDto> {
    if (actor.rol !== "ADMIN") {
      throw new ForbiddenError("Solo un administrador puede modificar la configuración");
    }

    const config = await this.repo.obtener();
    config.actualizar(dto, this.clock.ahora());
    await this.repo.guardar(config);
    return config.toDto();
  }
}

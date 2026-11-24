import type { Actor } from "@/shared/application/actor";
import type { Clock } from "@/shared/application/clock";
import type { FileStorage } from "@/shared/application/file-storage";
import { ForbiddenError } from "@/shared/domain/errors";
import type { ConfiguracionEmpresaDto } from "../contracts";
import type { ConfiguracionRepository } from "../domain/company-settings-repository";

export class SubirLogo {
  constructor(
    private readonly repo: ConfiguracionRepository,
    private readonly storage: FileStorage,
    private readonly clock: Clock,
  ) {}

  async ejecutar(dataUrl: string, actor: Actor): Promise<ConfiguracionEmpresaDto> {
    if (actor.rol !== "ADMIN") {
      throw new ForbiddenError("Solo un administrador puede actualizar el logo");
    }

    const config = await this.repo.obtener();
    const anterior = config.logoRuta;
    const limpio = dataUrl.trim();

    if (!limpio) {
      if (anterior) await this.storage.eliminar(anterior);
      config.actualizarLogo(null, this.clock.ahora());
    } else {
      const ruta = await this.storage.guardarDataUrl("logos", limpio);
      if (anterior && anterior !== ruta) await this.storage.eliminar(anterior);
      config.actualizarLogo(ruta, this.clock.ahora());
    }

    await this.repo.guardar(config);
    return config.toDto();
  }
}

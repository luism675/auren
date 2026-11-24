import type { ValorarServicioPortalDto } from "../contracts";
import type { PortalRepository } from "../domain/portal-repository";
import { obtenerPortalPorToken } from "./resolve-portal";

export class RegistrarValoracionPortal {
  constructor(private readonly repo: PortalRepository) {}

  async ejecutar(
    token: string,
    dto: ValorarServicioPortalDto,
  ): Promise<{ ok: true; mensaje: string }> {
    const portal = await obtenerPortalPorToken(this.repo, token);
    portal.valorarServicio(dto.ordenId);
    await this.repo.guardar(portal);

    return {
      ok: true,
      mensaje: "Gracias por su calificación. Su opinión nos ayuda a mejorar.",
    };
  }
}

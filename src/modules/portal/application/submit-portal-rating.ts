import type { ValorarServicioPortalDto } from "../contracts";
import type { PortalRetencionCommand } from "../domain/portal-ports";
import type { PortalRepository } from "../domain/portal-repository";
import { obtenerPortalPorToken } from "./resolve-portal";

export class RegistrarValoracionPortal {
  constructor(
    private readonly repo: PortalRepository,
    private readonly retencionCommand: PortalRetencionCommand,
  ) {}

  async ejecutar(
    token: string,
    dto: ValorarServicioPortalDto,
  ): Promise<{ ok: true; mensaje: string }> {
    const portal = await obtenerPortalPorToken(this.repo, token);
    portal.validarOrdenParaValorar(dto.ordenId);

    await this.retencionCommand.registrarValoracion({
      ordenId: dto.ordenId,
      conforme: dto.conforme,
      puntaje: dto.puntaje,
      comentario: dto.comentario,
    });

    return {
      ok: true,
      mensaje: "Gracias por su calificación. Su opinión nos ayuda a mejorar.",
    };
  }
}

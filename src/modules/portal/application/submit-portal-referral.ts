import type { RecomendarPersonaPortalDto } from "../contracts";
import type { PortalRetencionCommand } from "../domain/portal-ports";
import type { PortalRepository } from "../domain/portal-repository";
import { obtenerPortalPorToken } from "./resolve-portal";

export class RegistrarReferidoPortal {
  constructor(
    private readonly repo: PortalRepository,
    private readonly retencionCommand: PortalRetencionCommand,
  ) {}

  async ejecutar(
    token: string,
    dto: RecomendarPersonaPortalDto,
  ): Promise<{ ok: true; mensaje: string }> {
    const portal = await obtenerPortalPorToken(this.repo, token);
    portal.validarReferido();

    await this.retencionCommand.registrarReferido({
      referidorId: portal.clienteId,
      nombre: dto.nombre,
      telefono: dto.telefono,
    });

    return {
      ok: true,
      mensaje: `Recibimos la recomendación de ${dto.nombre.trim()}. Muchas gracias por confiar en nosotros.`,
    };
  }
}

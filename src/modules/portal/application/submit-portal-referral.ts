import type { RecomendarPersonaPortalDto } from "../contracts";
import type { PortalRepository } from "../domain/portal-repository";
import { obtenerPortalPorToken } from "./resolve-portal";

export class RegistrarReferidoPortal {
  constructor(private readonly repo: PortalRepository) {}

  async ejecutar(
    token: string,
    dto: RecomendarPersonaPortalDto,
  ): Promise<{ ok: true; mensaje: string }> {
    const portal = await obtenerPortalPorToken(this.repo, token);
    portal.validarReferido();

    return {
      ok: true,
      mensaje: `Recibimos la recomendación de ${dto.nombre.trim()}. Muchas gracias por confiar en nosotros.`,
    };
  }
}

import type { Actor } from "@/shared/application/actor";
import type { Clock } from "@/shared/application/clock";
import { ForbiddenError, NotFoundError } from "@/shared/domain/errors";
import type { PortalEnlaceDto } from "../contracts";
import type { PortalClienteQuery } from "../domain/portal-ports";
import type { PortalTokenRepository } from "../domain/portal-token-repository";

export class ListarEnlacesPortal {
  constructor(
    private readonly tokens: PortalTokenRepository,
    private readonly clientes: PortalClienteQuery,
    private readonly clock: Clock,
  ) {}

  async ejecutar(clienteId: string, actor: Actor): Promise<PortalEnlaceDto[]> {
    if (actor.rol !== "ADMIN" && actor.rol !== "ASESOR") {
      throw new ForbiddenError("No tienes permisos para consultar enlaces del portal");
    }

    const existe = await this.clientes.existeCliente(clienteId);
    if (!existe) {
      throw new NotFoundError("Cliente no encontrado");
    }

    const registros = await this.tokens.listarPorCliente(clienteId);
    const ahoraMs = this.clock.ahora().getTime();

    return registros.map((r) => ({
      ...r,
      activo: r.revocadoEn === null && new Date(r.expiraEn).getTime() > ahoraMs,
    }));
  }
}

import type { Actor } from "@/shared/application/actor";
import type { Clock } from "@/shared/application/clock";
import type { IdGenerator } from "@/shared/application/id-generator";
import type { TokenHasher } from "@/shared/application/token-hasher";
import { sumarDias } from "@/shared/domain/bogota-date";
import { ForbiddenError, NotFoundError } from "@/shared/domain/errors";
import type { GenerarEnlacePortalDto } from "../contracts";
import type {
  PortalClienteQuery,
  PortalEmpresaQuery,
  PortalTokenGenerator,
} from "../domain/portal-ports";
import type { PortalTokenRepository } from "../domain/portal-token-repository";

export class GenerarEnlacePortal {
  constructor(
    private readonly tokens: PortalTokenRepository,
    private readonly clientes: PortalClienteQuery,
    private readonly empresa: PortalEmpresaQuery,
    private readonly tokenGenerator: PortalTokenGenerator,
    private readonly tokenHasher: TokenHasher,
    private readonly ids: IdGenerator,
    private readonly clock: Clock,
    private readonly appUrl: string,
  ) {}

  async ejecutar(clienteId: string, actor: Actor): Promise<GenerarEnlacePortalDto> {
    if (actor.rol !== "ADMIN" && actor.rol !== "ASESOR") {
      throw new ForbiddenError("No tienes permisos para generar enlaces del portal");
    }

    const existe = await this.clientes.existeCliente(clienteId);
    if (!existe) {
      throw new NotFoundError("Cliente no encontrado");
    }

    const config = await this.empresa.obtener();
    const diasVigencia = config.diasVigenciaPortal ?? 30;
    const ahora = this.clock.ahora();
    const expiraEn = sumarDias(ahora, diasVigencia);
    const rawToken = this.tokenGenerator.generar();
    const tokenHash = this.tokenHasher.hashear(rawToken);

    const creado = await this.tokens.crear({
      id: this.ids.nuevo(),
      clienteId,
      tokenHash,
      expiraEn,
      creadoPorId: actor.id,
    });

    const baseUrl = this.appUrl.replace(/\/$/, "");
    return {
      enlace: {
        ...creado,
        activo: true,
      },
      token: rawToken,
      url: `${baseUrl}/portal/${rawToken}`,
    };
  }
}

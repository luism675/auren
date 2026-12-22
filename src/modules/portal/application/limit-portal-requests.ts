import { TooManyRequestsError } from "@/shared/domain/errors";
import type { Clock } from "@/shared/application/clock";
import type { TokenHasher } from "@/shared/application/token-hasher";
import {
  LIMITES_PORTAL,
  type AccionPortal,
  type RequestRateLimiter,
} from "../domain/request-rate-limiter";

/** Frena el exceso de solicitudes por IP y por token, sin consultar la base de datos. */
export class LimitarSolicitudesPortal {
  constructor(
    private readonly limiter: RequestRateLimiter,
    private readonly hasher: TokenHasher,
    private readonly clock: Clock,
  ) {}

  async ejecutar(input: { accion: AccionPortal; ip: string; token: string }): Promise<void> {
    const limites = LIMITES_PORTAL[input.accion];
    const ahora = this.clock.ahora();

    // La IP también se resume: viene de una cabecera y su tamaño no está acotado.
    const claves = [
      { clave: `${input.accion}:ip:${this.hasher.hashear(input.ip)}`, limite: limites.porIp },
      { clave: `${input.accion}:token:${this.hasher.hashear(input.token)}`, limite: limites.porToken },
    ];

    for (const { clave, limite } of claves) {
      const { permitido, reintentarEnSegundos } = await this.limiter.consumir(clave, limite, ahora);
      if (!permitido) {
        const minutos = Math.max(1, Math.ceil(reintentarEnSegundos / 60));
        throw new TooManyRequestsError(
          `Ha realizado demasiadas solicitudes. Intente de nuevo en ${minutos} ${minutos === 1 ? "minuto" : "minutos"}.`,
          reintentarEnSegundos,
        );
      }
    }
  }
}

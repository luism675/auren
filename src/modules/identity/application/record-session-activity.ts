import type { Clock } from "@/shared/application/clock";
import type { TokenHasher } from "@/shared/application/token-hasher";
import { UnauthorizedError } from "@/shared/domain/errors";
import type { SesionRepository } from "../domain/session-repository";

/** Registra el pulso de actividad y la última ruta visitada en una sesión vigente. */
export class RegistrarActividadSesion {
  constructor(
    private readonly sesiones: SesionRepository,
    private readonly tokenHasher: TokenHasher,
    private readonly clock: Clock,
  ) {}

  async ejecutar(token: string | null, ruta?: string | null): Promise<{ ok: true }> {
    if (!token) {
      throw new UnauthorizedError("Debes iniciar sesión para continuar");
    }

    const ahora = this.clock.ahora();
    const sesion = await this.sesiones.buscarPorTokenHash(this.tokenHasher.hashear(token));
    if (!sesion || !sesion.estaVigente(ahora)) {
      throw new UnauthorizedError("Tu sesión ha expirado. Inicia sesión nuevamente.");
    }

    sesion.registrarActividad(ahora, ruta);
    await this.sesiones.guardar(sesion);

    return { ok: true };
  }
}

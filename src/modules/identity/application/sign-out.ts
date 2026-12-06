import type { Clock } from "@/shared/application/clock";
import type { TokenHasher } from "@/shared/application/token-hasher";
import type { SesionRepository } from "../domain/session-repository";

export class CerrarSesion {
  constructor(
    private readonly sesiones: SesionRepository,
    private readonly tokenHasher: TokenHasher,
    private readonly clock?: Clock,
  ) {}

  /** Idempotente: cerrar una sesión que ya no existe no es un error. */
  async ejecutar(token: string): Promise<void> {
    if (!token) return;
    const sesion = await this.sesiones.buscarPorTokenHash(this.tokenHasher.hashear(token));
    if (!sesion) return;

    sesion.revocar(this.clock?.ahora());
    await this.sesiones.guardar(sesion);
  }
}

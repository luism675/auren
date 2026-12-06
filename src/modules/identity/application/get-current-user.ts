import type { Clock } from "@/shared/application/clock";
import type { TokenHasher } from "@/shared/application/token-hasher";
import type { UsuarioDto } from "../contracts";
import type { SesionRepository } from "../domain/session-repository";
import type { UsuarioRepository } from "../domain/user-repository";

export interface SesionActual {
  usuario: UsuarioDto;
}

export class ObtenerUsuarioActual {
  constructor(
    private readonly usuarios: UsuarioRepository,
    private readonly sesiones: SesionRepository,
    private readonly tokenHasher: TokenHasher,
    private readonly clock: Clock,
  ) {}

  /** Devuelve null en cualquier caso inválido: sesión vencida, inactiva, revocada o usuario inactivo. */
  async ejecutar(token: string | null): Promise<SesionActual | null> {
    if (!token) return null;

    const sesion = await this.sesiones.buscarPorTokenHash(this.tokenHasher.hashear(token));
    if (!sesion || !sesion.estaVigente(this.clock.ahora())) return null;

    const usuario = await this.usuarios.buscarPorId(sesion.usuarioId);
    if (!usuario || !usuario.estaActivo()) return null;

    return { usuario: usuario.toDto() };
  }
}

import type { Clock } from "@/shared/application/clock";
import type { IdGenerator } from "@/shared/application/id-generator";
import type { PasswordHasher } from "@/shared/application/password-hasher";
import type { TokenHasher } from "@/shared/application/token-hasher";
import { ForbiddenError, UnauthorizedError } from "@/shared/domain/errors";
import type { LoginDto, UsuarioDto } from "../contracts";
import type { SesionRepository } from "../domain/session-repository";
import type { TokenGenerator } from "../domain/token-generator";
import type { Usuario } from "../domain/user";
import type { UsuarioRepository } from "../domain/user-repository";
import { abrirSesion } from "./open-session";

export interface SesionIniciada {
  usuario: UsuarioDto;
  token: string;
  expiraEn: Date;
}

/** Mismo mensaje para correo inexistente y contraseña incorrecta: no se enumeran cuentas. */
const CREDENCIALES_INVALIDAS = "Correo o contraseña incorrectos";

export class IniciarSesion {
  private hashRelleno: string | null = null;

  constructor(
    private readonly usuarios: UsuarioRepository,
    private readonly sesiones: SesionRepository,
    private readonly hasher: PasswordHasher,
    private readonly ids: IdGenerator,
    private readonly tokens: TokenGenerator,
    private readonly tokenHasher: TokenHasher,
    private readonly clock: Clock,
  ) {}

  async ejecutar(dto: LoginDto): Promise<SesionIniciada> {
    const usuario = await this.usuarios.buscarPorEmail(dto.email);
    const credencialesValidas = await this.verificarCredenciales(usuario, dto.password);

    if (!usuario || !credencialesValidas) {
      throw new UnauthorizedError(CREDENCIALES_INVALIDAS);
    }
    if (!usuario.estaActivo()) {
      throw new ForbiddenError("Tu cuenta está inactiva. Contacta a un administrador.");
    }

    const { token, expiraEn } = await abrirSesion({
      sesiones: this.sesiones,
      ids: this.ids,
      tokens: this.tokens,
      tokenHasher: this.tokenHasher,
      clock: this.clock,
      usuarioId: usuario.id,
    });

    return { usuario: usuario.toDto(), token, expiraEn };
  }

  /**
   * Cuando el correo no existe se verifica igual contra un hash de relleno:
   * si no, la respuesta llegaría más rápido y delataría qué cuentas existen.
   */
  private async verificarCredenciales(
    usuario: Usuario | null,
    password: string,
  ): Promise<boolean> {
    if (usuario) return this.hasher.verificar(usuario.passwordHash, password);

    this.hashRelleno ??= await this.hasher.hashear("cuenta-inexistente");
    await this.hasher.verificar(this.hashRelleno, password);
    return false;
  }
}

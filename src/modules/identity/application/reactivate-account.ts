import type { Clock } from "@/shared/application/clock";
import type { IdGenerator } from "@/shared/application/id-generator";
import type { PasswordHasher } from "@/shared/application/password-hasher";
import type { TokenHasher } from "@/shared/application/token-hasher";
import { ConflictError, UnauthorizedError } from "@/shared/domain/errors";
import type { LoginDto } from "../contracts";
import type { SesionRepository } from "../domain/session-repository";
import type { TokenGenerator } from "../domain/token-generator";
import type { UsuarioRepository } from "../domain/user-repository";
import { abrirSesion, type MetadataSesion } from "./open-session";
import type { SesionIniciada } from "./sign-in";

/** Reactiva una cuenta deshabilitada temporalmente (deletedAt != null) validando sus credenciales. */
export class ReactivarCuenta {
  constructor(
    private readonly usuarios: UsuarioRepository,
    private readonly sesiones: SesionRepository,
    private readonly hasher: PasswordHasher,
    private readonly ids: IdGenerator,
    private readonly tokens: TokenGenerator,
    private readonly tokenHasher: TokenHasher,
    private readonly clock: Clock,
  ) {}

  async ejecutar(dto: LoginDto, meta?: MetadataSesion): Promise<SesionIniciada> {
    const email = dto.email.trim().toLowerCase();
    const usuario = this.usuarios.buscarPorEmailIncluyendoEliminados
      ? await this.usuarios.buscarPorEmailIncluyendoEliminados(email)
      : await this.usuarios.buscarPorEmail(email);

    if (!usuario) {
      throw new UnauthorizedError("Correo o contraseña incorrectos");
    }

    const ok = await this.hasher.verificar(usuario.passwordHash, dto.password);
    if (!ok) {
      throw new UnauthorizedError("Correo o contraseña incorrectos");
    }

    if (usuario.deletedAt === null) {
      throw new ConflictError("Esta cuenta ya se encuentra activa. Inicia sesión normalmente.");
    }

    usuario.reactivar();
    await this.usuarios.guardar(usuario);

    const { token, expiraEn } = await abrirSesion({
      sesiones: this.sesiones,
      ids: this.ids,
      tokens: this.tokens,
      tokenHasher: this.tokenHasher,
      clock: this.clock,
      usuarioId: usuario.id,
      meta,
    });

    return { usuario: usuario.toDto(), token, expiraEn };
  }
}

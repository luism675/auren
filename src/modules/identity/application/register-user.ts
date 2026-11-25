import type { Clock } from "@/shared/application/clock";
import type { IdGenerator } from "@/shared/application/id-generator";
import type { PasswordHasher } from "@/shared/application/password-hasher";
import type { TokenHasher } from "@/shared/application/token-hasher";
import { ConflictError } from "@/shared/domain/errors";
import type { RegistroDto } from "../contracts";
import type { SesionRepository } from "../domain/session-repository";
import type { TokenGenerator } from "../domain/token-generator";
import { Usuario } from "../domain/user";
import type { UsuarioRepository } from "../domain/user-repository";
import { abrirSesion } from "./open-session";
import type { SesionIniciada } from "./sign-in";

/** Registro público: siempre crea un ASESOR y deja la sesión abierta. */
export class RegistrarUsuario {
  constructor(
    private readonly usuarios: UsuarioRepository,
    private readonly sesiones: SesionRepository,
    private readonly hasher: PasswordHasher,
    private readonly ids: IdGenerator,
    private readonly tokens: TokenGenerator,
    private readonly tokenHasher: TokenHasher,
    private readonly clock: Clock,
  ) {}

  async ejecutar(dto: RegistroDto): Promise<SesionIniciada> {
    const email = dto.email.trim().toLowerCase();

    const existente = this.usuarios.buscarPorEmailIncluyendoEliminados
      ? await this.usuarios.buscarPorEmailIncluyendoEliminados(email)
      : await this.usuarios.buscarPorEmail(email);

    if (existente) {
      if (existente.deletedAt !== null) {
        throw new ConflictError(
          "Esta cuenta fue deshabilitada temporalmente. Puedes reactivarla desde Iniciar sesión.",
        );
      }
      throw new ConflictError(`Ya existe una cuenta con el correo "${email}"`);
    }

    const usuario = Usuario.crear({
      id: this.ids.nuevo(),
      nombre: dto.nombre,
      apellido: dto.apellido,
      email,
      telefono: dto.telefono,
      rol: "ASESOR",
      passwordHash: await this.hasher.hashear(dto.password),
      createdAt: this.clock.ahora(),
    });

    await this.usuarios.guardar(usuario);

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
}

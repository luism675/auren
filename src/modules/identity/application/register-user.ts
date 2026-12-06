import type { Clock } from "@/shared/application/clock";
import type { IdGenerator } from "@/shared/application/id-generator";
import type { PasswordHasher } from "@/shared/application/password-hasher";
import type { TokenHasher } from "@/shared/application/token-hasher";
import { ForbiddenError } from "@/shared/domain/errors";
import type { RegistroDto } from "../contracts";
import type { SesionRepository } from "../domain/session-repository";
import type { TokenGenerator } from "../domain/token-generator";
import type { UsuarioRepository } from "../domain/user-repository";
import type { MetadataSesion } from "./open-session";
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

  async ejecutar(_dto: RegistroDto, _meta?: MetadataSesion): Promise<SesionIniciada> {
    void _dto;
    void _meta;
    void this.usuarios;
    void this.sesiones;
    void this.hasher;
    void this.ids;
    void this.tokens;
    void this.tokenHasher;
    void this.clock;
    throw new ForbiddenError(
      "El registro público está deshabilitado. Solicita tu cuenta al administrador.",
    );
  }
}

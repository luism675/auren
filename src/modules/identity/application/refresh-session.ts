import type { Clock } from "@/shared/application/clock";
import type { IdGenerator } from "@/shared/application/id-generator";
import type { TokenHasher } from "@/shared/application/token-hasher";
import { UnauthorizedError } from "@/shared/domain/errors";
import type { SesionRepository } from "../domain/session-repository";
import type { TokenGenerator } from "../domain/token-generator";
import type { UsuarioRepository } from "../domain/user-repository";
import { abrirSesion, type MetadataSesion } from "./open-session";
import type { SesionIniciada } from "./sign-in";

/** Renueva una sesión vigente (o móvil dentro de su ventana de gracia) rotando el token y revocando la anterior. */
export class RefrescarSesion {
  constructor(
    private readonly usuarios: UsuarioRepository,
    private readonly sesiones: SesionRepository,
    private readonly ids: IdGenerator,
    private readonly tokens: TokenGenerator,
    private readonly tokenHasher: TokenHasher,
    private readonly clock: Clock,
  ) {}

  async ejecutar(token: string | null, meta?: MetadataSesion): Promise<SesionIniciada> {
    if (!token) {
      throw new UnauthorizedError("Debes iniciar sesión para continuar");
    }

    const ahora = this.clock.ahora();
    const sesion = await this.sesiones.buscarPorTokenHash(this.tokenHasher.hashear(token));
    if (!sesion || !sesion.puedeRefrescar(ahora)) {
      throw new UnauthorizedError("Tu sesión ha expirado. Inicia sesión nuevamente.");
    }

    const usuario = await this.usuarios.buscarPorId(sesion.usuarioId);
    if (!usuario || !usuario.estaActivo()) {
      throw new UnauthorizedError("Tu sesión ya no es válida");
    }

    sesion.revocar(ahora);
    await this.sesiones.guardar(sesion);

    const esMovil = Boolean(meta?.esMovil || sesion.esSesionMovil());
    const { token: nuevoToken, expiraEn } = await abrirSesion({
      sesiones: this.sesiones,
      ids: this.ids,
      tokens: this.tokens,
      tokenHasher: this.tokenHasher,
      clock: this.clock,
      usuarioId: usuario.id,
      meta: {
        ...meta,
        esMovil,
        dispositivo: meta?.dispositivo ?? sesion.dispositivo,
      },
    });

    return { usuario: usuario.toDto(), token: nuevoToken, expiraEn };
  }
}

import { SystemClock } from "@/shared/application/clock";
import { UuidGenerator } from "@/shared/application/id-generator";
import { Argon2PasswordHasher } from "@/shared/infrastructure/security/argon2-password-hasher";
import { Sha256TokenHasher } from "@/shared/infrastructure/security/sha256-token-hasher";
import { ActualizarMiPerfil } from "./application/update-own-profile";
import { ActualizarUsuario } from "./application/update-user";
import { CambiarMiPassword } from "./application/change-own-password";
import { CerrarSesion } from "./application/sign-out";
import { CrearUsuario } from "./application/create-user";
import { EliminarMiCuenta } from "./application/delete-own-account";
import { EliminarUsuario } from "./application/delete-user";
import { ObtenerUsuarioActual } from "./application/get-current-user";
import { ObtenerUsuario } from "./application/get-user";
import { IniciarSesion } from "./application/sign-in";
import { ListarTecnicos } from "./application/list-technicians";
import { ListarUsuarios } from "./application/list-users";
import { ReactivarCuenta } from "./application/reactivate-account";
import { RegistrarActividadSesion } from "./application/record-session-activity";
import { RefrescarSesion } from "./application/refresh-session";
import { RegistrarUsuario } from "./application/register-user";
import type { TecnicoResumenDto } from "./contracts";
import { CryptoTokenGenerator } from "./infrastructure/crypto-token-generator";
import { InMemoryLoginRateLimiter } from "./infrastructure/in-memory-login-rate-limiter";
import { PrismaSesionRepository } from "./infrastructure/prisma-session-repository";
import { PrismaUsuarioRepository } from "./infrastructure/prisma-user-repository";

/** Puerto de solo lectura para consultar técnicos desde otros slices. */
export interface UsuariosQuery {
  listarTecnicos(): Promise<TecnicoResumenDto[]>;
  obtenerNombre(id: string): Promise<string | null>;
  existeTecnicoActivo(id: string): Promise<boolean>;
}

/** Fábrica principal de casos de uso del slice identity. */
export function makeIdentity() {
  const hasher = new Argon2PasswordHasher();
  const usuarios = new PrismaUsuarioRepository();
  const sesiones = new PrismaSesionRepository();
  const ids = new UuidGenerator();
  const tokens = new CryptoTokenGenerator();
  const tokenHasher = new Sha256TokenHasher();
  const clock = new SystemClock();
  const loginRateLimiter = new InMemoryLoginRateLimiter();

  return {
    iniciarSesion: new IniciarSesion(
      usuarios,
      sesiones,
      hasher,
      ids,
      tokens,
      tokenHasher,
      clock,
      loginRateLimiter,
    ),
    refrescarSesion: new RefrescarSesion(usuarios, sesiones, ids, tokens, tokenHasher, clock),
    registrarActividadSesion: new RegistrarActividadSesion(sesiones, tokenHasher, clock),
    registrarUsuario: new RegistrarUsuario(
      usuarios,
      sesiones,
      hasher,
      ids,
      tokens,
      tokenHasher,
      clock,
    ),
    reactivarCuenta: new ReactivarCuenta(
      usuarios,
      sesiones,
      hasher,
      ids,
      tokens,
      tokenHasher,
      clock,
    ),
    cerrarSesion: new CerrarSesion(sesiones, tokenHasher, clock),
    obtenerUsuarioActual: new ObtenerUsuarioActual(usuarios, sesiones, tokenHasher, clock),
    obtenerUsuario: new ObtenerUsuario(usuarios),
    crearUsuario: new CrearUsuario(usuarios, hasher, ids, clock),
    actualizarUsuario: new ActualizarUsuario(usuarios, sesiones, hasher),
    eliminarUsuario: new EliminarUsuario(usuarios, sesiones, clock),
    actualizarMiPerfil: new ActualizarMiPerfil(usuarios),
    cambiarMiPassword: new CambiarMiPassword(usuarios, hasher),
    eliminarMiCuenta: new EliminarMiCuenta(usuarios, sesiones, clock),
    listarUsuarios: new ListarUsuarios(usuarios),
    listarTecnicos: new ListarTecnicos(usuarios),
  };
}

/** Fábrica del puerto de lectura de usuarios para otros slices. */
export function makeUsuariosQuery(): UsuariosQuery {
  const usuarios = new PrismaUsuarioRepository();

  return {
    async listarTecnicos() {
      const items = await usuarios.listar({ rol: "TECNICO", estado: "ACTIVOS" });
      return items.map((u) => {
        const dto = u.toDto();
        return {
          id: dto.id,
          nombre: dto.nombre,
          apellido: dto.apellido,
          telefono: dto.telefono,
        };
      });
    },
    async obtenerNombre(id: string) {
      const usuario = await usuarios.buscarPorId(id);
      if (!usuario) return null;
      const dto = usuario.toDto();
      return `${dto.nombre} ${dto.apellido}`;
    },
    async existeTecnicoActivo(id: string) {
      const usuario = await usuarios.buscarPorId(id);
      return Boolean(usuario && usuario.rol === "TECNICO" && usuario.estaActivo());
    },
  };
}

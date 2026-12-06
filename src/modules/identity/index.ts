import type { Actor, Rol } from "@/shared/application/actor";
import { ForbiddenError, UnauthorizedError } from "@/shared/domain/errors";
import { makeIdentity, makeUsuariosQuery, type UsuariosQuery } from "./composition";
import { leerTokenSesion, NOMBRE_COOKIE_SESION } from "./session-cookie";

/** Puerto de solo lectura para consultar técnicos desde otros slices. */
export type { UsuariosQuery };

/** Fábrica del puerto de consulta de usuarios y técnicos activos. */
export { makeUsuariosQuery };

/** Nombre de la cookie httpOnly que almacena el token de sesión activo. */
export { NOMBRE_COOKIE_SESION };

/** Tiempo máximo de inactividad permitido antes de invalidar una sesión (en ms). */
export { INACTIVIDAD_MAX_MS } from "./domain/session";

/** Obtiene la sesión y el usuario actual a partir del token de cookie o devuelve null. */
export async function obtenerSesionDesdeToken(token: string | null | undefined) {
  return makeIdentity().obtenerUsuarioActual.ejecutar(token ?? null);
}

/** Obtiene el actor autenticado desde la cookie de sesión o devuelve null. */
export async function getActor(req: Request): Promise<Actor | null> {
  const token = leerTokenSesion(req);
  const actual = await obtenerSesionDesdeToken(token);
  if (!actual) return null;

  return { id: actual.usuario.id, rol: actual.usuario.rol };
}

/** Exige sesión válida y rol autorizado; lanza UnauthorizedError o ForbiddenError. */
export async function requireRole(req: Request, roles: readonly Rol[]): Promise<Actor> {
  const actor = await getActor(req);
  if (!actor) {
    throw new UnauthorizedError("Debes iniciar sesión para continuar");
  }
  if (!roles.includes(actor.rol)) {
    throw new ForbiddenError("No tienes permisos para realizar esta acción");
  }
  return actor;
}

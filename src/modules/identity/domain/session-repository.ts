import type { Sesion } from "./session";

/** Puerto de persistencia de sesiones. */
export interface SesionRepository {
  guardar(sesion: Sesion): Promise<void>;
  buscarPorTokenHash(tokenHash: string): Promise<Sesion | null>;
  buscarPorId(id: string): Promise<Sesion | null>;
  revocarPorUsuarioId(usuarioId: string): Promise<void>;
}

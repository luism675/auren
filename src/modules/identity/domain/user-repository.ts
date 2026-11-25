import type { RolUsuario, Usuario } from "./user";

export interface CriteriosBusquedaUsuarios {
  q?: string;
  rol?: RolUsuario | "TODOS";
  estado?: "TODOS" | "ACTIVOS" | "INACTIVOS";
}

/** Puerto de persistencia de usuarios del equipo. */
export interface UsuarioRepository {
  buscarPorEmail(email: string): Promise<Usuario | null>;
  buscarPorEmailIncluyendoEliminados?(email: string): Promise<Usuario | null>;
  buscarPorId(id: string): Promise<Usuario | null>;
  listar(filtros: CriteriosBusquedaUsuarios): Promise<Usuario[]>;
  guardar(usuario: Usuario): Promise<void>;
  eliminarFisicamente(id: string): Promise<void>;
}

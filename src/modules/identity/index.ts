import type { TecnicoResumenDto } from "./contracts";
import { listarUsuariosMock } from "./infrastructure/mock-usuarios";

/** Puerto de solo lectura para consultar técnicos desde otros slices. */
export interface UsuariosQuery {
  listarTecnicos(): Promise<TecnicoResumenDto[]>;
  obtenerNombre(id: string): Promise<string | null>;
}

/** Fábrica en memoria de UsuariosQuery para desarrollo sin base de datos. */
export function makeMockUsuariosQuery(): UsuariosQuery {
  return {
    async listarTecnicos() {
      return listarUsuariosMock({ rol: "TECNICO", estado: "ACTIVOS" });
    },
    async obtenerNombre(id: string) {
      const usuario = listarUsuariosMock().find((u) => u.id === id);
      return usuario ? `${usuario.nombre} ${usuario.apellido}` : null;
    },
  };
}

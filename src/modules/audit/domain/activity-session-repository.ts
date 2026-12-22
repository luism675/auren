import type { SesionActividad } from "./activity-session";
import type { PaginaFilas, RangoDia, RangoFilas } from "./audit-page";
import type { RolAuditoria } from "./audit-types";

export interface CriteriosBusquedaSesiones {
  q?: string;
  rol?: RolAuditoria | "TODOS";
  soloActivas?: boolean;
  usuarioId?: string;
}

/** Sesiones de un usuario que cumplen los filtros, resumidas. */
export interface UsuarioConSesiones {
  sesionesCount: number;
  activasCount: number;
  minutosTotales: number;
  ultimaSesion: SesionActividad;
}

export interface ResumenSesiones {
  /** Personas distintas con al menos una sesión activa. */
  usuariosActivos: number;
  iniciadasDia: number;
  total: number;
  minutosTotales: number;
}

/** Puerto de persistencia y consulta para sesiones de actividad. */
export interface SesionActividadRepository {
  guardar(sesion: SesionActividad): Promise<void>;
  /** Más recientes primero; desempata por id descendente. */
  listarPagina(
    filtros: CriteriosBusquedaSesiones,
    rango: RangoFilas,
    ahora: Date,
  ): Promise<PaginaFilas<SesionActividad>>;
  /** Un elemento por usuario, ordenado por su última sesión. */
  listarUsuariosPagina(
    filtros: CriteriosBusquedaSesiones,
    rango: RangoFilas,
    ahora: Date,
  ): Promise<PaginaFilas<UsuarioConSesiones>>;
  resumir(dia: RangoDia, ahora: Date): Promise<ResumenSesiones>;
}

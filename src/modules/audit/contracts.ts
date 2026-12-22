import type { Rol } from "@/shared/application/actor";

export const ACCIONES_AUDITORIA = [
  "CREAR",
  "ACTUALIZAR",
  "ELIMINAR",
  "ESTADO",
  "LOGIN",
  "LOGOUT",
] as const;

export type AccionAuditoria = (typeof ACCIONES_AUDITORIA)[number];

export const MODULOS_AUDITORIA = [
  "clientes",
  "ordenes",
  "servicios",
  "usuarios",
  "cobros",
  "sesiones",
  "configuracion",
  "retencion",
  "portal",
] as const;

export type ModuloAuditoria = (typeof MODULOS_AUDITORIA)[number];

export type ValorAuditoria = string | number | boolean | null;

export interface SesionActividadDto {
  id: string;
  usuarioId: string;
  usuarioNombre: string;
  usuarioEmail: string;
  usuarioRol: Rol;
  inicioEn: string;
  salidaEn: string | null;
  duracionMinutos: number;
  activa: boolean;
  ip: string;
  dispositivo: string;
  accionesCount: number;
}

export interface LogAuditoriaDto {
  id: string;
  fechaEn: string;
  usuarioId: string;
  usuarioNombre: string;
  usuarioRol: Rol;
  accion: AccionAuditoria;
  modulo: ModuloAuditoria;
  entidadTipo: string;
  entidadId: string;
  entidadEtiqueta: string;
  resumen: string;
  antes: Record<string, ValorAuditoria> | null;
  despues: Record<string, ValorAuditoria> | null;
  ip: string;
}

/** Usuario con el resumen de sus sesiones que cumplen los filtros. */
export interface UsuarioSesionesDto {
  usuarioId: string;
  usuarioNombre: string;
  usuarioEmail: string;
  usuarioRol: Rol;
  sesionesCount: number;
  activasCount: number;
  minutosTotales: number;
  ultimaSesion: SesionActividadDto;
}

/** Métricas sobre todo el historial, sin aplicar los filtros de las listas. */
export interface AuditoriaResumenDto {
  usuariosEnLinea: number;
  sesionesHoy: number;
  tiempoPromedioMinutos: number;
  eventosHoy: number;
  eliminacionesTotales: number;
}

export interface FiltrosLogs {
  q?: string;
  rol?: Rol | "TODOS";
  accion?: AccionAuditoria | "TODOS";
  modulo?: ModuloAuditoria | "TODOS";
}

export interface FiltrosSesiones {
  q?: string;
  rol?: Rol | "TODOS";
  soloActivas?: boolean;
  usuarioId?: string;
}

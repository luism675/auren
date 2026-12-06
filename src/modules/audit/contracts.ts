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

export interface AuditoriaResumenDto {
  usuariosEnLinea: number;
  sesionesHoy: number;
  tiempoPromedioMinutos: number;
  eventosHoy: number;
  eliminacionesRecientes: number;
}

export interface AuditoriaResponse {
  sesiones: SesionActividadDto[];
  logs: LogAuditoriaDto[];
  resumen: AuditoriaResumenDto;
}

export interface FiltrosAuditoria {
  q?: string;
  rol?: Rol | "TODOS";
  accion?: AccionAuditoria | "TODOS";
  modulo?: ModuloAuditoria | "TODOS";
  soloActivas?: boolean;
}

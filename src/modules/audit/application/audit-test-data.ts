import type { Actor } from "@/shared/application/actor";
import type { Clock } from "@/shared/application/clock";
import { SesionActividad, type SesionActividadSnapshot } from "../domain/activity-session";
import { LogAuditoria, type LogAuditoriaSnapshot } from "../domain/audit-log";

/** Datos de ejemplo. Solo para tests. */
export const ADMIN: Actor = { id: "u-1", rol: "ADMIN" };
export const SIN_PERMISO: Actor[] = [
  { id: "u-2", rol: "ASESOR" },
  { id: "u-3", rol: "TECNICO" },
];
export const PRIMERA_PAGINA = { pagina: 1, porPagina: 25 };

export const relojFijo: Clock = { ahora: () => new Date("2026-11-22T15:00:00.000Z") };

export function sesionDePrueba(cambios: Partial<SesionActividadSnapshot> = {}): SesionActividad {
  return SesionActividad.crear({
    id: "ses-1",
    usuarioId: "u-1",
    usuarioNombre: "Carolina Mejía",
    usuarioEmail: "carolina@auren.co",
    usuarioRol: "ADMIN",
    inicioEn: "2026-11-22T14:00:00.000Z",
    salidaEn: null,
    duracionMinutos: 60,
    activa: true,
    ip: "181.53.112.48",
    dispositivo: "Chrome · Windows 11",
    accionesCount: 5,
    ...cambios,
  });
}

export function logDePrueba(cambios: Partial<LogAuditoriaSnapshot> = {}): LogAuditoria {
  return LogAuditoria.crear({
    id: "log-1",
    fechaEn: "2026-11-22T14:30:00.000Z",
    usuarioId: "u-1",
    usuarioNombre: "Carolina Mejía",
    usuarioRol: "ADMIN",
    accion: "ELIMINAR",
    modulo: "clientes",
    entidadTipo: "Cliente",
    entidadId: "c-1",
    entidadEtiqueta: "Cliente Antiguo",
    resumen: "Archivó cliente duplicado",
    antes: { nombre: "Cliente Antiguo" },
    despues: null,
    ip: "181.53.112.48",
    ...cambios,
  });
}

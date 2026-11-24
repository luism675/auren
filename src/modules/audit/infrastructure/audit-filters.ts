import type { SesionActividadSnapshot } from "../domain/activity-session";
import type { CriteriosBusquedaSesiones } from "../domain/activity-session-repository";
import type { LogAuditoriaSnapshot } from "../domain/audit-log";
import type { CriteriosBusquedaLogs } from "../domain/audit-log-repository";

/** Filtro y orden compartidos para sesiones de actividad. */
export function filtrarSesiones(
  items: SesionActividadSnapshot[],
  filtros: CriteriosBusquedaSesiones = {},
): SesionActividadSnapshot[] {
  const q = filtros.q?.trim().toLowerCase() ?? "";

  return items
    .filter((s) => {
      if (filtros.rol && filtros.rol !== "TODOS" && s.usuarioRol !== filtros.rol) {
        return false;
      }
      if (filtros.soloActivas && !s.activa) return false;
      if (!q) return true;
      return (
        s.usuarioNombre.toLowerCase().includes(q) ||
        s.usuarioEmail.toLowerCase().includes(q) ||
        s.dispositivo.toLowerCase().includes(q) ||
        s.ip.includes(q)
      );
    })
    .sort((a, b) => b.inicioEn.localeCompare(a.inicioEn));
}

/** Filtro y orden compartidos para logs de auditoría. */
export function filtrarLogs(
  items: LogAuditoriaSnapshot[],
  filtros: CriteriosBusquedaLogs = {},
): LogAuditoriaSnapshot[] {
  const q = filtros.q?.trim().toLowerCase() ?? "";

  return items
    .filter((l) => {
      if (filtros.rol && filtros.rol !== "TODOS" && l.usuarioRol !== filtros.rol) {
        return false;
      }
      if (filtros.accion && filtros.accion !== "TODOS" && l.accion !== filtros.accion) {
        return false;
      }
      if (filtros.modulo && filtros.modulo !== "TODOS" && l.modulo !== filtros.modulo) {
        return false;
      }
      if (!q) return true;
      return (
        l.usuarioNombre.toLowerCase().includes(q) ||
        l.entidadEtiqueta.toLowerCase().includes(q) ||
        l.resumen.toLowerCase().includes(q) ||
        l.entidadTipo.toLowerCase().includes(q)
      );
    })
    .sort((a, b) => b.fechaEn.localeCompare(a.fechaEn));
}

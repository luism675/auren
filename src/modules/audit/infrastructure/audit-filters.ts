import { normalizarBusqueda } from "@/shared/domain/search-text";
import type { SesionActividadSnapshot } from "../domain/activity-session";
import type { CriteriosBusquedaSesiones } from "../domain/activity-session-repository";
import type { LogAuditoriaSnapshot } from "../domain/audit-log";
import type { CriteriosBusquedaLogs } from "../domain/audit-log-repository";

/** Filtro y orden en memoria (solo tests) para sesiones de actividad. */
export function filtrarSesiones(
  items: SesionActividadSnapshot[],
  filtros: CriteriosBusquedaSesiones = {},
): SesionActividadSnapshot[] {
  const q = normalizarBusqueda(filtros.q ?? "");

  return items
    .filter((s) => {
      if (filtros.rol && filtros.rol !== "TODOS" && s.usuarioRol !== filtros.rol) {
        return false;
      }
      if (filtros.usuarioId && s.usuarioId !== filtros.usuarioId) return false;
      if (filtros.soloActivas && !s.activa) return false;
      if (!q) return true;
      return (
        normalizarBusqueda(s.usuarioNombre).includes(q) ||
        normalizarBusqueda(s.usuarioEmail).includes(q) ||
        normalizarBusqueda(s.dispositivo).includes(q) ||
        normalizarBusqueda(s.ip).includes(q)
      );
    })
    .sort((a, b) => b.inicioEn.localeCompare(a.inicioEn) || b.id.localeCompare(a.id));
}

/** Filtro y orden en memoria (solo tests) para logs de auditoría. */
export function filtrarLogs(
  items: LogAuditoriaSnapshot[],
  filtros: CriteriosBusquedaLogs = {},
): LogAuditoriaSnapshot[] {
  const q = normalizarBusqueda(filtros.q ?? "");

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
        normalizarBusqueda(l.usuarioNombre).includes(q) ||
        normalizarBusqueda(l.entidadEtiqueta).includes(q) ||
        normalizarBusqueda(l.resumen).includes(q) ||
        normalizarBusqueda(l.entidadTipo).includes(q)
      );
    })
    .sort((a, b) => b.fechaEn.localeCompare(a.fechaEn) || b.id.localeCompare(a.id));
}

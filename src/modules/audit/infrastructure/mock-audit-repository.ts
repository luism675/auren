import { SesionActividad, type SesionActividadSnapshot } from "../domain/activity-session";
import type {
  CriteriosBusquedaSesiones,
  SesionActividadRepository,
} from "../domain/activity-session-repository";
import { LogAuditoria, type LogAuditoriaSnapshot } from "../domain/audit-log";
import type {
  CriteriosBusquedaLogs,
  LogAuditoriaRepository,
} from "../domain/audit-log-repository";
import { filtrarLogs, filtrarSesiones } from "./audit-filters";
import { buildSeedLogs, buildSeedSesiones } from "./audit-seed";

const globalStore = globalThis as unknown as {
  __aurenAuditSessionsRepo?: Map<string, SesionActividadSnapshot>;
  __aurenAuditLogsRepo?: Map<string, LogAuditoriaSnapshot>;
};

function getSessionsStore(): Map<string, SesionActividadSnapshot> {
  if (!globalStore.__aurenAuditSessionsRepo) {
    globalStore.__aurenAuditSessionsRepo = new Map(
      buildSeedSesiones().map((s) => [s.id, { ...s }] as const),
    );
  }
  return globalStore.__aurenAuditSessionsRepo;
}

function getLogsStore(): Map<string, LogAuditoriaSnapshot> {
  if (!globalStore.__aurenAuditLogsRepo) {
    globalStore.__aurenAuditLogsRepo = new Map(
      buildSeedLogs().map((l) => [l.id, LogAuditoria.restaurar(l).toDto()] as const),
    );
  }
  return globalStore.__aurenAuditLogsRepo;
}

/** Adaptador de demostración para sesiones de actividad. */
export class MockSesionActividadRepository implements SesionActividadRepository {
  async guardar(sesion: SesionActividad): Promise<void> {
    getSessionsStore().set(sesion.id, sesion.toDto());
  }

  async listar(filtros: CriteriosBusquedaSesiones = {}): Promise<SesionActividad[]> {
    const filtradas = filtrarSesiones(
      [...getSessionsStore().values()].map((item) => ({ ...item })),
      filtros,
    );
    return filtradas.map((item) => SesionActividad.restaurar(item));
  }
}

/** Adaptador de demostración para logs de auditoría. */
export class MockLogAuditoriaRepository implements LogAuditoriaRepository {
  async guardar(log: LogAuditoria): Promise<void> {
    getLogsStore().set(log.id, log.toDto());
  }

  async listar(filtros: CriteriosBusquedaLogs = {}): Promise<LogAuditoria[]> {
    const filtrados = filtrarLogs(
      [...getLogsStore().values()].map((item) => LogAuditoria.restaurar(item).toDto()),
      filtros,
    );
    return filtrados.map((item) => LogAuditoria.restaurar(item));
  }
}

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

/** Solo para tests. Cumple el mismo contrato que el repositorio de Prisma. */
export class InMemorySesionActividadRepository implements SesionActividadRepository {
  private readonly items = new Map<string, SesionActividadSnapshot>();

  async guardar(sesion: SesionActividad): Promise<void> {
    this.items.set(sesion.id, sesion.toDto());
  }

  async listar(filtros: CriteriosBusquedaSesiones = {}): Promise<SesionActividad[]> {
    const filtradas = filtrarSesiones(
      [...this.items.values()].map((item) => ({ ...item })),
      filtros,
    );
    return filtradas.map((item) => SesionActividad.restaurar(item));
  }
}

/** Solo para tests. Cumple el mismo contrato que el repositorio de Prisma. */
export class InMemoryLogAuditoriaRepository implements LogAuditoriaRepository {
  private readonly items = new Map<string, LogAuditoriaSnapshot>();

  async guardar(log: LogAuditoria): Promise<void> {
    this.items.set(log.id, log.toDto());
  }

  async listar(filtros: CriteriosBusquedaLogs = {}): Promise<LogAuditoria[]> {
    const filtrados = filtrarLogs(
      [...this.items.values()].map((item) => LogAuditoria.restaurar(item).toDto()),
      filtros,
    );
    return filtrados.map((item) => LogAuditoria.restaurar(item));
  }
}

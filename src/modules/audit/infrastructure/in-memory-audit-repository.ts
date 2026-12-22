import { SesionActividad, type SesionActividadSnapshot } from "../domain/activity-session";
import type {
  CriteriosBusquedaSesiones,
  ResumenSesiones,
  SesionActividadRepository,
  UsuarioConSesiones,
} from "../domain/activity-session-repository";
import { LogAuditoria, type LogAuditoriaSnapshot } from "../domain/audit-log";
import type {
  CriteriosBusquedaLogs,
  LogAuditoriaRepository,
  ResumenLogs,
} from "../domain/audit-log-repository";
import type { PaginaFilas, RangoDia, RangoFilas } from "../domain/audit-page";
import { filtrarLogs, filtrarSesiones } from "./audit-filters";

function enDia(iso: string, { desde, hasta }: RangoDia): boolean {
  const fecha = new Date(iso);
  return fecha >= desde && fecha < hasta;
}

function cortar<T>(items: T[], { skip, take }: RangoFilas): PaginaFilas<T> {
  return { items: items.slice(skip, skip + take), total: items.length };
}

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

  async listarPagina(
    filtros: CriteriosBusquedaSesiones,
    rango: RangoFilas,
  ): Promise<PaginaFilas<SesionActividad>> {
    return cortar(await this.listar(filtros), rango);
  }

  async listarUsuariosPagina(
    filtros: CriteriosBusquedaSesiones,
    rango: RangoFilas,
  ): Promise<PaginaFilas<UsuarioConSesiones>> {
    const grupos = new Map<string, UsuarioConSesiones>();
    for (const sesion of await this.listar(filtros)) {
      const { usuarioId, activa, duracionMinutos } = sesion.toDto();
      const previo = grupos.get(usuarioId);
      grupos.set(usuarioId, {
        sesionesCount: (previo?.sesionesCount ?? 0) + 1,
        activasCount: (previo?.activasCount ?? 0) + (activa ? 1 : 0),
        minutosTotales: (previo?.minutosTotales ?? 0) + duracionMinutos,
        ultimaSesion: previo?.ultimaSesion ?? sesion,
      });
    }
    return cortar([...grupos.values()], rango);
  }

  async resumir(dia: RangoDia): Promise<ResumenSesiones> {
    const items = [...this.items.values()];
    return {
      usuariosActivos: new Set(items.filter((s) => s.activa).map((s) => s.usuarioId)).size,
      iniciadasDia: items.filter((s) => enDia(s.inicioEn, dia)).length,
      total: items.length,
      minutosTotales: items.reduce((acc, s) => acc + s.duracionMinutos, 0),
    };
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

  async listarPagina(
    filtros: CriteriosBusquedaLogs,
    rango: RangoFilas,
  ): Promise<PaginaFilas<LogAuditoria>> {
    return cortar(await this.listar(filtros), rango);
  }

  async resumir(dia: RangoDia): Promise<ResumenLogs> {
    const items = [...this.items.values()];
    return {
      eventosDia: items.filter((l) => enDia(l.fechaEn, dia)).length,
      eliminacionesTotales: items.filter((l) => l.accion === "ELIMINAR").length,
    };
  }
}

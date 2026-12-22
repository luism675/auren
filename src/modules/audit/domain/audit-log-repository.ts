import type { LogAuditoria } from "./audit-log";
import type { PaginaFilas, RangoDia, RangoFilas } from "./audit-page";
import type {
  AccionAuditoriaDominio,
  ModuloAuditoriaDominio,
  RolAuditoria,
} from "./audit-types";

export interface CriteriosBusquedaLogs {
  q?: string;
  rol?: RolAuditoria | "TODOS";
  accion?: AccionAuditoriaDominio | "TODOS";
  modulo?: ModuloAuditoriaDominio | "TODOS";
}

export interface ResumenLogs {
  eventosDia: number;
  eliminacionesTotales: number;
}

/** Puerto de persistencia y consulta para logs de auditoría. */
export interface LogAuditoriaRepository {
  guardar(log: LogAuditoria): Promise<void>;
  /** Más recientes primero; desempata por id descendente. */
  listarPagina(filtros: CriteriosBusquedaLogs, rango: RangoFilas): Promise<PaginaFilas<LogAuditoria>>;
  resumir(dia: RangoDia): Promise<ResumenLogs>;
}

import type { LogAuditoria } from "./audit-log";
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

/** Puerto de persistencia y consulta para logs de auditoría. */
export interface LogAuditoriaRepository {
  guardar(log: LogAuditoria): Promise<void>;
  listar(filtros?: CriteriosBusquedaLogs): Promise<LogAuditoria[]>;
}

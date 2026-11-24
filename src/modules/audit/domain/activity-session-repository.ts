import type { SesionActividad } from "./activity-session";
import type { RolAuditoria } from "./audit-types";

export interface CriteriosBusquedaSesiones {
  q?: string;
  rol?: RolAuditoria | "TODOS";
  soloActivas?: boolean;
}

/** Puerto de persistencia y consulta para sesiones de actividad. */
export interface SesionActividadRepository {
  guardar(sesion: SesionActividad): Promise<void>;
  listar(filtros?: CriteriosBusquedaSesiones): Promise<SesionActividad[]>;
}

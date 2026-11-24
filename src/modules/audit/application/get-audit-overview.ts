import type { Actor } from "@/shared/application/actor";
import type { Clock } from "@/shared/application/clock";
import { ForbiddenError } from "@/shared/domain/errors";
import type { AuditoriaResponse, FiltrosAuditoria } from "../contracts";
import type { SesionActividadRepository } from "../domain/activity-session-repository";
import type { LogAuditoriaRepository } from "../domain/audit-log-repository";
import { calcularResumenAuditoria } from "../domain/audit-summary";

/** Caso de uso para consultar sesiones, logs y métricas de auditoría. */
export class ConsultarAuditoria {
  constructor(
    private readonly sesionesRepo: SesionActividadRepository,
    private readonly logsRepo: LogAuditoriaRepository,
    private readonly clock: Clock,
  ) {}

  async ejecutar(filtros: FiltrosAuditoria, actor: Actor): Promise<AuditoriaResponse> {
    if (actor.rol !== "ADMIN") {
      throw new ForbiddenError("Solo un administrador puede consultar la auditoría");
    }

    const [todasSesiones, todosLogs, sesionesFiltradas, logsFiltrados] = await Promise.all([
      this.sesionesRepo.listar(),
      this.logsRepo.listar(),
      this.sesionesRepo.listar({
        q: filtros.q,
        rol: filtros.rol,
        soloActivas: filtros.soloActivas,
      }),
      this.logsRepo.listar({
        q: filtros.q,
        rol: filtros.rol,
        accion: filtros.accion,
        modulo: filtros.modulo,
      }),
    ]);

    return {
      sesiones: sesionesFiltradas.map((sesion) => sesion.toDto()),
      logs: logsFiltrados.map((log) => log.toDto()),
      resumen: calcularResumenAuditoria(todasSesiones, todosLogs, this.clock.ahora()),
    };
  }
}

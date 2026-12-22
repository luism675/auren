import type { Actor } from "@/shared/application/actor";
import type { Clock } from "@/shared/application/clock";
import { rangoDiaBogota } from "@/shared/domain/bogota-date";
import type { AuditoriaResumenDto } from "../contracts";
import type { SesionActividadRepository } from "../domain/activity-session-repository";
import type { LogAuditoriaRepository } from "../domain/audit-log-repository";
import { exigirAdmin } from "./require-admin";

/** Consulta las métricas de auditoría sobre todo el historial; "hoy" es el día de Bogotá. */
export class ConsultarResumenAuditoria {
  constructor(
    private readonly sesionesRepo: SesionActividadRepository,
    private readonly logsRepo: LogAuditoriaRepository,
    private readonly clock: Clock,
  ) {}

  async ejecutar(actor: Actor): Promise<AuditoriaResumenDto> {
    exigirAdmin(actor);
    const ahora = this.clock.ahora();
    const hoy = rangoDiaBogota(ahora);
    const [sesiones, logs] = await Promise.all([
      this.sesionesRepo.resumir(hoy, ahora),
      this.logsRepo.resumir(hoy),
    ]);

    return {
      usuariosEnLinea: sesiones.usuariosActivos,
      sesionesHoy: sesiones.iniciadasDia,
      tiempoPromedioMinutos:
        sesiones.total > 0 ? Math.round(sesiones.minutosTotales / sesiones.total) : 0,
      eventosHoy: logs.eventosDia,
      eliminacionesTotales: logs.eliminacionesTotales,
    };
  }
}

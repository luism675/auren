import { SystemClock } from "@/shared/application/clock";
import { UuidGenerator } from "@/shared/application/id-generator";
import { ConsultarResumenAuditoria } from "./application/get-audit-summary";
import { ListarSesionesActividad } from "./application/list-activity-sessions";
import { ListarLogsAuditoria } from "./application/list-audit-logs";
import { ListarUsuariosConSesiones } from "./application/list-session-users";
import {
  RegistrarAuditoria,
  type RegistrarAuditoriaInput,
} from "./application/record-audit-log";
import {
  PrismaLogAuditoriaRepository,
  PrismaSesionActividadRepository,
} from "./infrastructure/prisma-audit-repository";

export type { RegistrarAuditoriaInput };

/** Puerto de escritura para registrar eventos de auditoría desde otros slices. */
export interface AuditoriaRecorder {
  registrar(input: RegistrarAuditoriaInput): Promise<void>;
}

/** Fábrica principal de casos de uso del slice audit. */
export function makeAudit() {
  const sesionesRepo = new PrismaSesionActividadRepository();
  const logsRepo = new PrismaLogAuditoriaRepository();
  const clock = new SystemClock();
  const ids = new UuidGenerator();

  return {
    listarLogs: new ListarLogsAuditoria(logsRepo),
    listarSesiones: new ListarSesionesActividad(sesionesRepo, clock),
    listarUsuariosConSesiones: new ListarUsuariosConSesiones(sesionesRepo, clock),
    consultarResumen: new ConsultarResumenAuditoria(sesionesRepo, logsRepo, clock),
    registrarAuditoria: new RegistrarAuditoria(logsRepo, ids, clock),
  };
}

/** Fábrica del puerto de escritura de auditoría para usar desde handlers HTTP. */
export function makeAuditoriaRecorder(): AuditoriaRecorder {
  const { registrarAuditoria } = makeAudit();
  return {
    async registrar(input: RegistrarAuditoriaInput): Promise<void> {
      try {
        await registrarAuditoria.ejecutar(input);
      } catch (error) {
        console.error("[audit] No se pudo registrar evento de auditoría:", error);
      }
    },
  };
}

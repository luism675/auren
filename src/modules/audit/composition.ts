import { SystemClock } from "@/shared/application/clock";
import { ConsultarAuditoria } from "./application/get-audit-overview";
import {
  MockLogAuditoriaRepository,
  MockSesionActividadRepository,
} from "./infrastructure/mock-audit-repository";

/** Fábrica principal de casos de uso del slice audit. */
export function makeAudit() {
  const sesionesRepo = new MockSesionActividadRepository();
  const logsRepo = new MockLogAuditoriaRepository();
  const clock = new SystemClock();

  return {
    consultarAuditoria: new ConsultarAuditoria(sesionesRepo, logsRepo, clock),
  };
}

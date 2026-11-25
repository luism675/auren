import { SystemClock } from "@/shared/application/clock";
import { ConsultarAuditoria } from "./application/get-audit-overview";
import {
  PrismaLogAuditoriaRepository,
  PrismaSesionActividadRepository,
} from "./infrastructure/prisma-audit-repository";

/** Fábrica principal de casos de uso del slice audit. */
export function makeAudit() {
  const sesionesRepo = new PrismaSesionActividadRepository();
  const logsRepo = new PrismaLogAuditoriaRepository();
  const clock = new SystemClock();

  return {
    consultarAuditoria: new ConsultarAuditoria(sesionesRepo, logsRepo, clock),
  };
}

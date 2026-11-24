import { bogotaDayKey } from "@/shared/domain/bogota-date";
import type { SesionActividad } from "./activity-session";
import type { LogAuditoria } from "./audit-log";
import type { AuditoriaResumenSnapshot } from "./audit-types";

/** Calcula métricas operativas de auditoría en zona horaria America/Bogota. */
export function calcularResumenAuditoria(
  sesiones: SesionActividad[],
  logs: LogAuditoria[],
  ahora: Date,
): AuditoriaResumenSnapshot {
  const hoyKey = bogotaDayKey(ahora);
  const duracionTotal = sesiones.reduce((acc, s) => acc + s.duracionMinutos, 0);

  return {
    usuariosEnLinea: sesiones.filter((s) => s.activa).length,
    sesionesHoy: sesiones.filter((s) => bogotaDayKey(new Date(s.inicioEn)) === hoyKey).length,
    tiempoPromedioMinutos:
      sesiones.length > 0 ? Math.round(duracionTotal / sesiones.length) : 0,
    eventosHoy: logs.filter((l) => bogotaDayKey(new Date(l.fechaEn)) === hoyKey).length,
    eliminacionesRecientes: logs.filter((l) => l.accion === "ELIMINAR").length,
  };
}

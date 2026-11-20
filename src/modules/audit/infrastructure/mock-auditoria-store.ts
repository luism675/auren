import type {
  AuditoriaResponse,
  FiltrosAuditoria,
  LogAuditoriaDto,
  SesionActividadDto,
} from "../contracts";
import { buildSeedLogs, buildSeedSesiones } from "./mock-auditoria-seed";

const bogotaDayFormatter = new Intl.DateTimeFormat("en-CA", {
  timeZone: "America/Bogota",
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
});

const globalStore = globalThis as unknown as {
  __mockAuditoriaSesiones?: SesionActividadDto[];
  __mockAuditoriaLogs?: LogAuditoriaDto[];
};

function getAuditoriaStore() {
  if (!globalStore.__mockAuditoriaSesiones) {
    globalStore.__mockAuditoriaSesiones = buildSeedSesiones();
  }
  if (!globalStore.__mockAuditoriaLogs) {
    globalStore.__mockAuditoriaLogs = buildSeedLogs();
  }
  return {
    sesiones: globalStore.__mockAuditoriaSesiones,
    logs: globalStore.__mockAuditoriaLogs,
  };
}

export function consultarAuditoriaMock(filtros: FiltrosAuditoria = {}): AuditoriaResponse {
  const { sesiones, logs } = getAuditoriaStore();
  const hoyKey = bogotaDayFormatter.format(new Date());

  const duracionTotal = sesiones.reduce((acc, s) => acc + s.duracionMinutos, 0);
  const resumen = {
    usuariosEnLinea: sesiones.filter((s) => s.activa).length,
    sesionesHoy: sesiones.filter(
      (s) => bogotaDayFormatter.format(new Date(s.inicioEn)) === hoyKey,
    ).length,
    tiempoPromedioMinutos:
      sesiones.length > 0 ? Math.round(duracionTotal / sesiones.length) : 0,
    eventosHoy: logs.filter(
      (l) => bogotaDayFormatter.format(new Date(l.fechaEn)) === hoyKey,
    ).length,
    eliminacionesRecientes: logs.filter((l) => l.accion === "ELIMINAR").length,
  };

  const q = filtros.q?.trim().toLowerCase() ?? "";

  const sesionesFiltradas = sesiones
    .filter((s) => {
      if (filtros.rol && filtros.rol !== "TODOS" && s.usuarioRol !== filtros.rol) {
        return false;
      }
      if (filtros.soloActivas && !s.activa) return false;
      if (!q) return true;
      return (
        s.usuarioNombre.toLowerCase().includes(q) ||
        s.usuarioEmail.toLowerCase().includes(q) ||
        s.dispositivo.toLowerCase().includes(q) ||
        s.ip.includes(q)
      );
    })
    .sort((a, b) => b.inicioEn.localeCompare(a.inicioEn));

  const logsFiltrados = logs
    .filter((l) => {
      if (filtros.rol && filtros.rol !== "TODOS" && l.usuarioRol !== filtros.rol) {
        return false;
      }
      if (filtros.accion && filtros.accion !== "TODOS" && l.accion !== filtros.accion) {
        return false;
      }
      if (filtros.modulo && filtros.modulo !== "TODOS" && l.modulo !== filtros.modulo) {
        return false;
      }
      if (!q) return true;
      return (
        l.usuarioNombre.toLowerCase().includes(q) ||
        l.entidadEtiqueta.toLowerCase().includes(q) ||
        l.resumen.toLowerCase().includes(q) ||
        l.entidadTipo.toLowerCase().includes(q)
      );
    })
    .sort((a, b) => b.fechaEn.localeCompare(a.fechaEn));

  return {
    sesiones: sesionesFiltradas,
    logs: logsFiltrados,
    resumen,
  };
}

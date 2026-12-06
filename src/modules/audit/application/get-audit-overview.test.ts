import { describe, expect, it } from "vitest";
import type { Clock } from "@/shared/application/clock";
import { ForbiddenError } from "@/shared/domain/errors";
import { SesionActividad } from "../domain/activity-session";
import { LogAuditoria } from "../domain/audit-log";
import {
  InMemoryLogAuditoriaRepository,
  InMemorySesionActividadRepository,
} from "../infrastructure/in-memory-audit-repository";
import { ConsultarAuditoria } from "./get-audit-overview";

const fixedClock: Clock = {
  ahora: () => new Date("2026-11-22T15:00:00.000Z"),
};

async function seedTestAudit() {
  const sesionesRepo = new InMemorySesionActividadRepository();
  const logsRepo = new InMemoryLogAuditoriaRepository();

  await sesionesRepo.guardar(
    SesionActividad.crear({
      id: "ses-1",
      usuarioId: "u-1",
      usuarioNombre: "Carolina Mejía",
      usuarioEmail: "carolina@auren.co",
      usuarioRol: "ADMIN",
      inicioEn: "2026-11-22T14:00:00.000Z",
      salidaEn: null,
      duracionMinutos: 60,
      activa: true,
      ip: "181.53.112.48",
      dispositivo: "Chrome · Windows 11",
      accionesCount: 5,
    }),
  );

  await sesionesRepo.guardar(
    SesionActividad.crear({
      id: "ses-2",
      usuarioId: "u-2",
      usuarioNombre: "Carlos Ramírez",
      usuarioEmail: "carlos@auren.co",
      usuarioRol: "TECNICO",
      inicioEn: "2026-11-21T14:00:00.000Z",
      salidaEn: "2026-11-21T16:00:00.000Z",
      duracionMinutos: 120,
      activa: false,
      ip: "186.114.42.90",
      dispositivo: "Chrome · Android 14",
      accionesCount: 3,
    }),
  );

  await logsRepo.guardar(
    LogAuditoria.crear({
      id: "log-1",
      fechaEn: "2026-11-22T14:30:00.000Z",
      usuarioId: "u-1",
      usuarioNombre: "Carolina Mejía",
      usuarioRol: "ADMIN",
      accion: "ELIMINAR",
      modulo: "clientes",
      entidadTipo: "Cliente",
      entidadId: "c-1",
      entidadEtiqueta: "Cliente Antiguo",
      resumen: "Archivó cliente duplicado",
      antes: { nombre: "Cliente Antiguo" },
      despues: null,
      ip: "181.53.112.48",
    }),
  );

  await logsRepo.guardar(
    LogAuditoria.crear({
      id: "log-2",
      fechaEn: "2026-11-21T15:00:00.000Z",
      usuarioId: "u-2",
      usuarioNombre: "Carlos Ramírez",
      usuarioRol: "TECNICO",
      accion: "ESTADO",
      modulo: "ordenes",
      entidadTipo: "OrdenServicio",
      entidadId: "o-1",
      entidadEtiqueta: "Cita #1001",
      resumen: "Inició atención en sitio",
      antes: { estado: "CONFIRMADA" },
      despues: { estado: "EN_EJECUCION" },
      ip: "186.114.42.90",
    }),
  );

  return { sesionesRepo, logsRepo };
}

describe("ConsultarAuditoria", () => {
  it("retorna sesiones, logs y resumen global para un administrador", async () => {
    const { sesionesRepo, logsRepo } = await seedTestAudit();
    const uc = new ConsultarAuditoria(sesionesRepo, logsRepo, fixedClock);

    const result = await uc.ejecutar({}, { id: "u-1", rol: "ADMIN" });

    expect(result.sesiones).toHaveLength(2);
    expect(result.logs).toHaveLength(2);
    expect(result.resumen).toEqual({
      usuariosEnLinea: 1,
      sesionesHoy: 1,
      tiempoPromedioMinutos: 90,
      eventosHoy: 1,
      eliminacionesRecientes: 1,
    });
  });

  it("aplica filtros de rol, estado activo, acción, módulo y búsqueda manteniendo el resumen global", async () => {
    const { sesionesRepo, logsRepo } = await seedTestAudit();
    const uc = new ConsultarAuditoria(sesionesRepo, logsRepo, fixedClock);

    const result = await uc.ejecutar(
      { rol: "TECNICO", soloActivas: true, accion: "ESTADO", modulo: "ordenes", q: "Carlos" },
      { id: "u-1", rol: "ADMIN" },
    );

    expect(result.sesiones).toHaveLength(0);
    expect(result.logs).toHaveLength(1);
    expect(result.logs[0]?.id).toBe("log-2");
    expect(result.resumen.usuariosEnLinea).toBe(1);
    expect(result.resumen.eventosHoy).toBe(1);
  });

  it("rechaza la consulta a roles que no son administradores", async () => {
    const { sesionesRepo, logsRepo } = await seedTestAudit();
    const uc = new ConsultarAuditoria(sesionesRepo, logsRepo, fixedClock);

    await expect(uc.ejecutar({}, { id: "u-2", rol: "ASESOR" })).rejects.toBeInstanceOf(
      ForbiddenError,
    );
    await expect(uc.ejecutar({}, { id: "u-3", rol: "TECNICO" })).rejects.toBeInstanceOf(
      ForbiddenError,
    );
  });

  it("filtra logs por los módulos configuracion, retencion y portal", async () => {
    const { sesionesRepo, logsRepo } = await seedTestAudit();
    const modulos = ["configuracion", "retencion", "portal"] as const;

    for (const modulo of modulos) {
      await logsRepo.guardar(
        LogAuditoria.crear({
          id: `log-${modulo}`,
          fechaEn: "2026-11-22T14:45:00.000Z",
          usuarioId: "u-1",
          usuarioNombre: "Carolina Mejía",
          usuarioRol: "ADMIN",
          accion: "ACTUALIZAR",
          modulo,
          entidadTipo: "Registro",
          entidadId: `id-${modulo}`,
          entidadEtiqueta: `Etiqueta ${modulo}`,
          resumen: `Evento en ${modulo}`,
          antes: null,
          despues: { activo: true },
          ip: "181.53.112.48",
        }),
      );
    }

    const uc = new ConsultarAuditoria(sesionesRepo, logsRepo, fixedClock);

    for (const modulo of modulos) {
      const result = await uc.ejecutar({ modulo }, { id: "u-1", rol: "ADMIN" });
      expect(result.logs).toHaveLength(1);
      expect(result.logs[0]?.id).toBe(`log-${modulo}`);
      expect(result.logs[0]?.modulo).toBe(modulo);
    }
  });
});

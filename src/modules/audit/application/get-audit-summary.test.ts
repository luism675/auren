import { describe, expect, it } from "vitest";
import { ForbiddenError } from "@/shared/domain/errors";
import {
  InMemoryLogAuditoriaRepository,
  InMemorySesionActividadRepository,
} from "../infrastructure/in-memory-audit-repository";
import { ADMIN, logDePrueba, relojFijo, sesionDePrueba, SIN_PERMISO } from "./audit-test-data";
import { ConsultarResumenAuditoria } from "./get-audit-summary";

describe("ConsultarResumenAuditoria", () => {
  it("rechaza a quien no es administrador", async () => {
    const uc = new ConsultarResumenAuditoria(
      new InMemorySesionActividadRepository(),
      new InMemoryLogAuditoriaRepository(),
      relojFijo,
    );
    for (const actor of SIN_PERMISO) {
      await expect(uc.ejecutar(actor)).rejects.toBeInstanceOf(ForbiddenError);
    }
    expect((await uc.ejecutar(ADMIN)).tiempoPromedioMinutos).toBe(0);
  });

  it("resume todo el historial y corta el día en Bogotá", async () => {
    const sesiones = new InMemorySesionActividadRepository();
    const logs = new InMemoryLogAuditoriaRepository();
    await sesiones.guardar(sesionDePrueba());
    // La misma persona en otro dispositivo cuenta una sola vez en línea.
    await sesiones.guardar(sesionDePrueba({ id: "ses-movil" }));
    await sesiones.guardar(
      sesionDePrueba({
        id: "ses-2",
        inicioEn: "2026-11-21T14:00:00.000Z",
        duracionMinutos: 120,
        activa: false,
      }),
    );
    await logs.guardar(logDePrueba({ id: "hoy", fechaEn: "2026-11-22T05:00:00.000Z" }));
    // 23:59 del día anterior en Bogotá, aunque en UTC ya es 22.
    await logs.guardar(logDePrueba({ id: "ayer", fechaEn: "2026-11-22T04:59:59.999Z" }));

    const uc = new ConsultarResumenAuditoria(sesiones, logs, relojFijo);
    expect(await uc.ejecutar(ADMIN)).toEqual({
      usuariosEnLinea: 1,
      sesionesHoy: 2,
      tiempoPromedioMinutos: 80,
      eventosHoy: 1,
      eliminacionesTotales: 2,
    });
  });
});

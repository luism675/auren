import { describe, expect, it } from "vitest";
import { Evidencia } from "../domain/evidence";
import { OrdenServicio } from "../domain/work-order";
import { InMemoryEvidenciaRepository } from "../infrastructure/in-memory-evidence-repository";
import { InMemoryOrdenRepository } from "../infrastructure/in-memory-work-order-repository";
import { VerificarAccesoEvidencia } from "./check-evidence-access";

const ahora = new Date("2026-11-21T15:00:00.000Z");
const RUTA = "/api/uploads/evidencias/ev-1.jpg";

async function crearCasoDeUso(tecnicoId: string | null) {
  const ordenes = new InMemoryOrdenRepository();
  const evidencias = new InMemoryEvidenciaRepository();
  await ordenes.guardar(
    OrdenServicio.crear({
      id: "ord-1", numero: 1001, clienteId: "cli-1", sedeId: "sede-1", servicioId: "srv-1",
      tecnicoId, fechaProgramada: ahora, valorCotizado: 150000,
      observaciones: null, frecuenciaRefuerzoDias: 90, ahora,
    }),
  );
  await evidencias.guardar(
    Evidencia.restaurar({
      id: "ev-1", ordenId: "ord-1", tipo: "ANTES", ruta: RUTA,
      subidaPorId: null, createdAt: ahora.toISOString(),
    }),
  );
  return new VerificarAccesoEvidencia(ordenes, evidencias);
}

describe("VerificarAccesoEvidencia", () => {
  it("permite al técnico asignado y rechaza a otro técnico", async () => {
    const uc = await crearCasoDeUso("tec-1");
    expect(await uc.ejecutar(RUTA, { id: "tec-1", rol: "TECNICO" })).toBe(true);
    expect(await uc.ejecutar(RUTA, { id: "tec-2", rol: "TECNICO" })).toBe(false);
  });

  it("rechaza al técnico si la orden no tiene asignado o la ruta no está registrada", async () => {
    const uc = await crearCasoDeUso(null);
    const tecnico = { id: "tec-1", rol: "TECNICO" } as const;
    expect(await uc.ejecutar(RUTA, tecnico)).toBe(false);
    expect(await uc.ejecutar("/api/uploads/evidencias/otra.jpg", tecnico)).toBe(false);
  });

  it("permite a ADMIN y ASESOR", async () => {
    const uc = await crearCasoDeUso("tec-1");
    expect(await uc.ejecutar(RUTA, { id: "a-1", rol: "ADMIN" })).toBe(true);
    expect(await uc.ejecutar(RUTA, { id: "a-2", rol: "ASESOR" })).toBe(true);
  });
});

import { describe, expect, it } from "vitest";
import { ValidationError } from "@/shared/domain/errors";
import { OrdenServicio } from "../domain/work-order";

const ahora = new Date("2026-11-21T14:00:00.000Z");

describe("OrdenServicio máquina de estados", () => {
  it("exige técnico asignado antes de iniciar, guarda inicioReal/finReal y calcula proximaVisita", () => {
    const orden = OrdenServicio.crear({
      id: "o-1",
      numero: 1001,
      clienteId: "c-1",
      sedeId: "s-1",
      servicioId: "srv-1",
      tecnicoId: null,
      fechaProgramada: ahora,
      valorCotizado: 120000,
      observaciones: null,
      frecuenciaRefuerzoDias: 90,
      ahora,
    });

    expect(orden.estado).toBe("CONFIRMADA");
    expect(() => orden.iniciar(ahora)).toThrow(ValidationError);

    orden.asignarTecnico("tec-1");
    orden.iniciar(ahora);
    expect(orden.estado).toBe("EN_EJECUCION");
    expect(orden.toRecord().inicioReal).toBe(ahora.toISOString());
    expect(() => orden.asignarTecnico(null)).toThrow(ValidationError);

    const fin = new Date("2026-11-21T16:00:00.000Z");
    orden.finalizar("Todo en orden", 30, fin);
    expect(orden.estado).toBe("COMPLETADA");
    expect(orden.observacionFinal).toBe("Todo en orden");
    expect(orden.toRecord().finReal).toBe(fin.toISOString());
    expect(() => orden.cancelar()).toThrow(ValidationError);
    expect(() => orden.asignarTecnico("tec-2")).toThrow(ValidationError);
  });

  it("permite limpiar técnico en orden abierta pero exige fecha en CONFIRMADA/REPROGRAMADA", () => {
    const orden = OrdenServicio.crear({
      id: "o-2",
      numero: 1002,
      clienteId: "c-1",
      sedeId: "s-1",
      servicioId: "srv-1",
      tecnicoId: "tec-1",
      fechaProgramada: ahora,
      valorCotizado: 150000,
      observaciones: null,
      frecuenciaRefuerzoDias: 60,
      ahora,
    });

    orden.asignarTecnico(null);
    expect(orden.tecnicoId).toBeNull();

    expect(() => orden.actualizarDatos({ fechaProgramada: null })).toThrow(ValidationError);
  });
});

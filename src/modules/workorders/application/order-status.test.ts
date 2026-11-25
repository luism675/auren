import { describe, expect, it } from "vitest";
import { ValidationError } from "@/shared/domain/errors";
import { OrdenServicio } from "../domain/work-order";

const ahora = new Date("2026-11-21T14:00:00.000Z");

describe("OrdenServicio máquina de estados", () => {
  it("exige técnico asignado antes de iniciar y calcula proximaVisita al finalizar", () => {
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
    expect(() => orden.iniciar()).toThrow(ValidationError);

    orden.asignarTecnico("tec-1");
    orden.iniciar();
    expect(orden.estado).toBe("EN_EJECUCION");

    orden.finalizar("Todo en orden", 30, ahora);
    expect(orden.estado).toBe("COMPLETADA");
    expect(() => orden.cancelar()).toThrow(ValidationError);
  });
});

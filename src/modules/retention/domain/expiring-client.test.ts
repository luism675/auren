import { describe, expect, it } from "vitest";
import { diferenciaDiasBogota } from "@/shared/domain/bogota-date";
import { limitesPorVencer } from "./expiring-client";

const MS = 1;

describe("limitesPorVencer", () => {
  // 02:00 UTC del 6 de marzo todavía es 5 de marzo en Bogotá.
  const ahora = new Date("2026-03-06T02:00:00.000Z");
  const limites = limitesPorVencer(ahora);
  const dias = (fecha: Date, ajuste = 0) =>
    diferenciaDiasBogota(new Date(fecha.getTime() + ajuste), ahora);

  it("corta los vencidos al inicio del día de Bogotá", () => {
    expect(limites.hoy.toISOString()).toBe("2026-03-05T05:00:00.000Z");
    expect(dias(limites.hoy)).toBe(0);
    expect(dias(limites.hoy, -MS)).toBe(-1);
  });

  it("incluye los días 7 y 30 completos en sus ventanas", () => {
    expect(dias(limites.finSieteDias, -MS)).toBe(7);
    expect(dias(limites.finSieteDias)).toBe(8);
    expect(dias(limites.finTreintaDias, -MS)).toBe(30);
    expect(dias(limites.finTreintaDias)).toBe(31);
  });

  it("limita la lista a 30 días exactos desde ahora", () => {
    expect(limites.tope.toISOString()).toBe("2026-04-05T02:00:00.000Z");
  });
});

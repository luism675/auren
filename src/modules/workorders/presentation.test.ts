import { describe, expect, it } from "vitest";
import { DIAS_MAXIMOS_CALENDARIO } from "./contracts";
import { rangoCalendario } from "./presentation/lib/rango-calendario";
import { ultimaPagina } from "./presentation/lib/ultima-pagina";

describe("rangoCalendario", () => {
  it("cubre de lunes a domingo en la vista de semana", () => {
    expect(rangoCalendario("semana", new Date("2026-12-23T02:00:00.000Z"))).toEqual({
      desde: "2026-12-21T05:00:00.000Z",
      hasta: "2026-12-28T05:00:00.000Z",
    });
  });

  it("incluye los días de relleno y nunca supera el máximo del servidor", () => {
    expect(rangoCalendario("mes", new Date("2026-12-22T15:00:00.000Z"))).toEqual({
      desde: "2026-11-30T05:00:00.000Z",
      hasta: "2027-01-04T05:00:00.000Z",
    });
    for (let mes = 0; mes < 48; mes += 1) {
      const { desde, hasta } = rangoCalendario("mes", new Date(Date.UTC(2026, mes, 15)));
      const dias = (Date.parse(hasta) - Date.parse(desde)) / 86_400_000;
      expect(dias).toBeLessThanOrEqual(DIAS_MAXIMOS_CALENDARIO);
    }
  });
});

describe("ultimaPagina", () => {
  it("calcula la última página válida, incluso sin resultados", () => {
    expect(ultimaPagina(0, 25)).toBe(1);
    expect(ultimaPagina(25, 25)).toBe(1);
    expect(ultimaPagina(26, 25)).toBe(2);
  });
});

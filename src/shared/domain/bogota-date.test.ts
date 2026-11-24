import { describe, expect, it } from "vitest";
import {
  bogotaDayKey,
  bogotaOffsetIso,
  diferenciaDiasBogota,
  parseFechaColombia,
  sumarDias,
} from "./bogota-date";

describe("bogota-date", () => {
  it("convierte instantes UTC cercanos a medianoche al día correcto en America/Bogota", () => {
    const utcTardeNoche = new Date("2026-11-20T03:30:00.000Z"); // 22:30 del 19 nov en Bogotá
    expect(bogotaDayKey(utcTardeNoche)).toBe("2026-11-19");
  });

  it("parsea fechas solo-día y datetime-local en hora de Colombia", () => {
    const soloDia = parseFechaColombia("2026-11-20");
    expect(soloDia?.toISOString()).toBe("2026-11-20T17:00:00.000Z");

    const local = parseFechaColombia("2026-11-20T09:30");
    expect(local?.toISOString()).toBe("2026-11-20T14:30:00.000Z");

    expect(parseFechaColombia("")).toBeNull();
    expect(parseFechaColombia("no-es-fecha")).toBeNull();
    expect(parseFechaColombia("2026-02-30")).toBeNull();
  });

  it("calcula diferencia de días calendario en America/Bogota y suma días", () => {
    const ref = new Date("2026-11-20T23:00:00-05:00");
    const manana = new Date("2026-11-21T01:00:00-05:00");
    const ayer = sumarDias(ref, -2);

    expect(diferenciaDiasBogota(manana, ref)).toBe(1);
    expect(diferenciaDiasBogota(ayer, ref)).toBe(-2);
    expect(bogotaOffsetIso(ref, 1, 8)).toBe("2026-11-21T13:00:00.000Z");
  });
});

import { describe, expect, it } from "vitest";
import { ajustarPagina } from "./page-range";

describe("ajustarPagina", () => {
  it("vuelve a la última página válida cuando la pedida queda fuera de rango", () => {
    expect(ajustarPagina(3, 50, 25)).toBe(2);
    expect(ajustarPagina(2, 50, 25)).toBe(2);
    expect(ajustarPagina(4, 0, 25)).toBe(1);
  });
});

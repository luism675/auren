import { describe, expect, it } from "vitest";
import { paginaDeRegreso } from "./presentation/pagina-valida";

describe("paginaDeRegreso", () => {
  it("vuelve a la última página válida solo si la pedida está fuera de rango", () => {
    expect(paginaDeRegreso(undefined)).toBeNull();
    expect(paginaDeRegreso({ pagina: 2, porPagina: 25, total: 50 })).toBeNull();
    expect(paginaDeRegreso({ pagina: 9, porPagina: 25, total: 51 })).toBe(3);
    expect(paginaDeRegreso({ pagina: 4, porPagina: 25, total: 0 })).toBe(1);
    expect(paginaDeRegreso({ pagina: 1, porPagina: 25, total: 0 })).toBeNull();
  });
});

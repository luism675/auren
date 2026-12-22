import { describe, expect, it } from "vitest";
import { Prisma } from "./generated/client";
import { columnaNormalizada, contieneTexto, patronSinTildes } from "./search-sql";

const coincide = (columna: string, texto: string) => new RegExp(patronSinTildes(texto)).test(columna);

describe("patronSinTildes", () => {
  it("ignora tildes, mayúsculas y espacios repetidos", () => {
    expect(coincide("ITAGÜÍ", "itagui")).toBe(true);
    expect(coincide("Munoz", "MUÑOZ")).toBe(true);
    expect(coincide("Ana   María", "ana maria")).toBe(true);
    expect(coincide("Envigado", "itagui")).toBe(false);
  });

  it("trata los caracteres especiales como literales", () => {
    for (const texto of [".", "%", "(", "[a]", "\\", "a.b", "$", "^", "-", "*"]) {
      expect(coincide(`x${texto}x`, texto)).toBe(true);
      expect(coincide("xyz", texto)).toBe(false);
    }
  });
});

describe("contieneTexto", () => {
  it("envía el texto como parámetro", () => {
    const sql = contieneTexto(Prisma.sql`c."nombre"`, "x'; --");
    expect(sql.values).toEqual([patronSinTildes("x'; --")]);
    expect(sql.sql).not.toContain("--");
  });
});

describe("columnaNormalizada", () => {
  it("empareja cada letra con tilde con su reemplazo", () => {
    const [conTilde, sinTilde] = columnaNormalizada(Prisma.sql`c."nombre"`).values as [string, string];
    expect([...conTilde]).toHaveLength([...sinTilde].length);
    expect(sinTilde).toMatch(/^[a-z]+$/);
  });
});

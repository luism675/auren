import { describe, expect, it } from "vitest";
import { Prisma } from "@/shared/infrastructure/prisma/generated/client";
import { condicionBusqueda, enVentana, esPorVencer } from "./retention-sql";
import { patronSinTildes } from "@/shared/infrastructure/prisma/search-sql";

const ahora = new Date("2026-03-06T02:00:00.000Z");
const campos = { textos: [Prisma.sql`c.nombre`], telefono: Prisma.sql`c.telefono` };

describe("condiciones SQL de retención", () => {
  it("excluye canceladas, borradas y órdenes con un refuerzo vigente", () => {
    const sql = esPorVencer(ahora);
    expect(sql.sql).toContain(`o.estado <> 'CANCELADA'`);
    expect(sql.sql).toContain(`o."deletedAt" IS NULL`);
    expect(sql.sql).toContain(`c."deletedAt" IS NULL`);
    expect(sql.sql).toContain(`refuerzo."ordenOrigenId" = o.id`);
    expect(sql.values).toEqual(["2026-04-05T02:00:00.000Z"]);
  });

  it("delimita cada ventana con días de Bogotá", () => {
    const hoy = "2026-03-05T05:00:00.000Z";
    expect(enVentana("VENCIDOS", ahora).values).toEqual([hoy]);
    expect(enVentana("7_DIAS", ahora).values).toEqual([hoy, "2026-03-13T05:00:00.000Z"]);
    expect(enVentana("30_DIAS", ahora).values).toEqual([hoy, "2026-04-05T05:00:00.000Z"]);
    expect(enVentana("TODOS", ahora).values).toEqual([]);
  });

  it("busca sin tildes y compara el teléfono solo por dígitos", () => {
    const sql = condicionBusqueda(" José 300-51 ", campos);
    expect(sql.values).toContain(patronSinTildes("jose 300-51"));
    expect(sql.values).toContain("30051");
    expect(sql.sql).not.toContain("30051");
    expect(condicionBusqueda("   ", campos).values).toEqual([]);
  });
});

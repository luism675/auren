import { describe, expect, it } from "vitest";
import { InMemoryOrdenLecturaRepository } from "../infrastructure/in-memory-work-order-read-repository";
import { GenerarEstadisticasOrdenes } from "./get-order-stats";
import { crearRepoConOrdenes } from "../infrastructure/work-order-test-helpers";

describe("GenerarEstadisticasOrdenes", () => {
  it("ordena la agenda por fecha y completa los estados sin órdenes", async () => {
    const repo = await crearRepoConOrdenes([
      { fechaProgramada: "2026-11-21T20:00:00.000Z" },
      { fechaProgramada: "2026-11-21T13:00:00.000Z" },
      { fechaProgramada: "2026-11-21T20:00:00.000Z" },
      { fechaProgramada: "2026-11-22T05:00:00.000Z" },
    ]);
    const lectura = new InMemoryOrdenLecturaRepository(repo, {}, {
      porEstado: [{ estado: "COMPLETADA", cantidad: 3, valor: 900 }],
      clientesAtendidos: 2,
      ticket: { suma: 900, cantidad: 3 },
      porServicio: [],
      activasSinTecnico: 1,
    });

    const datos = await new GenerarEstadisticasOrdenes(lectura).ejecutar({
      desde: new Date("2026-11-21T05:00:00.000Z"),
      hasta: new Date("2026-11-22T05:00:00.000Z"),
    });

    expect(datos.agenda.map((o) => o.id)).toEqual(["o-2", "o-3", "o-1"]);
    expect(datos.porEstado).toHaveLength(6);
    expect(datos.porEstado).toContainEqual({ estado: "COMPLETADA", cantidad: 3, valor: 900 });
    expect(datos.porEstado).toContainEqual({ estado: "CANCELADA", cantidad: 0, valor: 0 });
    expect(datos).toMatchObject({ clientesAtendidos: 2, activasSinTecnico: 1 });
  });
});

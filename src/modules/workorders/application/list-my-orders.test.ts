import { describe, expect, it } from "vitest";
import { InMemoryOrdenLecturaRepository } from "../infrastructure/in-memory-work-order-read-repository";
import { ListarMisOrdenes } from "./list-my-orders";
import { ADMIN, crearRepoConOrdenes, reloj, TECNICO } from "../infrastructure/work-order-test-helpers";

describe("ListarMisOrdenes", () => {
  it("devuelve TODAS las órdenes del técnico, sin paginar y con la forma de siempre", async () => {
    const repo = await crearRepoConOrdenes([
      ...Array.from({ length: 350 }, () => ({})),
      { tecnicoId: "tec-2" },
      { tecnicoId: null },
    ]);
    const uc = new ListarMisOrdenes(new InMemoryOrdenLecturaRepository(repo), reloj);

    const respuesta = await uc.ejecutar({}, TECNICO);
    expect(respuesta.items).toHaveLength(350);
    expect(respuesta.items.every((o) => o.tecnico?.id === "tec-1")).toBe(true);
    expect(respuesta.total).toBe(350);
    expect(Object.keys(respuesta).sort()).toEqual(["items", "resumen", "total"]);
  });

  it("muestra a un administrador solo lo asignado a él y respeta estado y soloHoy", async () => {
    const repo = await crearRepoConOrdenes([
      { tecnicoId: "admin-1", estado: "CONFIRMADA" },
      { tecnicoId: "admin-1", estado: "COMPLETADA", fechaProgramada: null },
      {},
    ]);
    const uc = new ListarMisOrdenes(new InMemoryOrdenLecturaRepository(repo), reloj);
    const ids = async (filtros: Parameters<typeof uc.ejecutar>[0]) =>
      (await uc.ejecutar(filtros, ADMIN)).items.map((o) => o.id);

    expect(await ids({})).toEqual(["o-2", "o-1"]);
    expect(await ids({ estado: "COMPLETADA" })).toEqual(["o-2"]);
    expect(await ids({ soloHoy: true })).toEqual(["o-1"]);
  });
});

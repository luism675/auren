import { describe, expect, it } from "vitest";
import { sumarDias } from "@/shared/domain/bogota-date";
import { ValidationError } from "@/shared/domain/errors";
import { InMemoryOrdenLecturaRepository } from "../infrastructure/in-memory-work-order-read-repository";
import { ListarOrdenesCalendario } from "./list-calendar-orders";
import { ADMIN, crearRepoConOrdenes, reloj, TECNICO } from "../infrastructure/work-order-test-helpers";

const desde = new Date("2026-11-01T05:00:00.000Z");
const hasta = new Date("2026-12-01T05:00:00.000Z");

async function crearCaso() {
  const repo = await crearRepoConOrdenes([
    { fechaProgramada: desde.toISOString() },
    { fechaProgramada: hasta.toISOString() },
    { fechaProgramada: null },
    { fechaProgramada: null, tecnicoId: "tec-2" },
    { fechaProgramada: "2026-11-15T15:00:00.000Z", tecnicoId: "tec-2" },
  ]);
  return new ListarOrdenesCalendario(new InMemoryOrdenLecturaRepository(repo), reloj);
}

describe("ListarOrdenesCalendario", () => {
  it("incluye el inicio, excluye el fin y cuenta aparte las que no tienen fecha", async () => {
    const uc = await crearCaso();
    const vista = await uc.ejecutar({ desde, hasta }, ADMIN);
    expect(vista.items.map((o) => o.id)).toEqual(["o-5", "o-1"]);
    expect(vista).toMatchObject({ total: 2, sinProgramar: 2 });
  });

  it("aplica el filtro de técnico y la visibilidad a la lista y al conteo", async () => {
    const uc = await crearCaso();
    const filtrada = await uc.ejecutar({ desde, hasta, tecnicoId: "tec-2" }, ADMIN);
    expect(filtrada).toMatchObject({ total: 1, sinProgramar: 1 });
    const propia = await uc.ejecutar({ desde, hasta }, TECNICO);
    expect(propia.items.map((o) => o.id)).toEqual(["o-1"]);
    expect(propia.sinProgramar).toBe(1);
  });

  it("acepta 45 días y rechaza rangos incompletos, invertidos o más largos", async () => {
    const uc = await crearCaso();
    await expect(
      uc.ejecutar({ desde, hasta: sumarDias(desde, 45) }, ADMIN),
    ).resolves.toBeDefined();

    for (const rango of [
      { desde },
      { hasta },
      { desde, hasta: desde },
      { desde: hasta, hasta: desde },
      { desde, hasta: new Date(sumarDias(desde, 45).getTime() + 1) },
    ]) {
      await expect(uc.ejecutar(rango, ADMIN)).rejects.toBeInstanceOf(ValidationError);
    }
  });
});

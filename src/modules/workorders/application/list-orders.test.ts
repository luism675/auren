import { describe, expect, it } from "vitest";
import type { Actor } from "@/shared/application/actor";
import { ForbiddenError } from "@/shared/domain/errors";
import type { OrdenRecord } from "../domain/work-order";
import { InMemoryOrdenLecturaRepository } from "../infrastructure/in-memory-work-order-read-repository";
import { ListarOrdenes } from "./list-orders";
import { ADMIN, crearRepoConOrdenes, reloj, TECNICO } from "../infrastructure/work-order-test-helpers";

const PAGINA = { pagina: 1, porPagina: 25 };

async function crearCaso(
  ordenes: Partial<OrdenRecord>[],
  relaciones?: ConstructorParameters<typeof InMemoryOrdenLecturaRepository>[1],
) {
  const repo = await crearRepoConOrdenes(ordenes);
  return new ListarOrdenes(new InMemoryOrdenLecturaRepository(repo, relaciones), reloj);
}

describe("ListarOrdenes", () => {
  it("aísla las órdenes, el total y el resumen cuando el actor es TECNICO", async () => {
    const uc = await crearCaso([
      { valorCotizado: 120000 },
      { tecnicoId: "tec-2", valorCotizado: 300000 },
    ]);

    const vistaTecnico = await uc.ejecutar(PAGINA, TECNICO);
    expect(vistaTecnico.items.map((o) => o.id)).toEqual(["o-1"]);
    expect(vistaTecnico.total).toBe(1);
    expect(vistaTecnico.resumen.valorCotizadoTotal).toBe(120000);

    const ajenas = await uc.ejecutar({ ...PAGINA, tecnicoId: "tec-2" }, TECNICO);
    expect(ajenas).toMatchObject({ items: [], total: 0 });

    const vistaAsesor = await uc.ejecutar(PAGINA, { id: "asesor-1", rol: "ASESOR" });
    expect(vistaAsesor.items).toHaveLength(2);
    expect(vistaAsesor.resumen.valorCotizadoTotal).toBe(420000);
  });

  it("rechaza un rol sin permisos", async () => {
    const uc = await crearCaso([]);
    const actor = { id: "x", rol: "CLIENTE" } as unknown as Actor;
    await expect(uc.ejecutar(PAGINA, actor)).rejects.toBeInstanceOf(ForbiddenError);
  });

  it("pagina por número descendente y cuenta todo lo filtrado", async () => {
    const uc = await crearCaso([{}, {}, {}, {}, {}]);
    const segunda = await uc.ejecutar({ pagina: 2, porPagina: 2 }, ADMIN);
    expect(segunda.items.map((o) => o.numero)).toEqual([1003, 1002]);
    expect(segunda).toMatchObject({ total: 5, pagina: 2, porPagina: 2 });
  });

  it("devuelve vacía una página fuera de rango y conserva el total real", async () => {
    const uc = await crearCaso([{}, {}, {}]);
    const lejana = await uc.ejecutar({ pagina: 9, porPagina: 2 }, ADMIN);
    expect(lejana).toMatchObject({ items: [], total: 3, pagina: 9 });
  });

  it("filtra por estado, técnico y sin asignar sin alterar el resumen", async () => {
    const uc = await crearCaso([
      { estado: "CONFIRMADA" },
      { estado: "POR_CONFIRMAR", tecnicoId: null },
      { estado: "CANCELADA", tecnicoId: "tec-2" },
    ]);
    const ids = async (filtros: object) =>
      (await uc.ejecutar({ ...PAGINA, ...filtros }, ADMIN)).items.map((o) => o.id);

    expect(await ids({ estado: "CONFIRMADA" })).toEqual(["o-1"]);
    expect(await ids({ estado: "TODOS" })).toEqual(["o-3", "o-2", "o-1"]);
    expect(await ids({ tecnicoId: "SIN_ASIGNAR" })).toEqual(["o-2"]);
    expect(await ids({ tecnicoId: "tec-2" })).toEqual(["o-3"]);

    const { resumen } = await uc.ejecutar({ ...PAGINA, estado: "CANCELADA" }, ADMIN);
    expect(resumen).toEqual({
      hoy: 2,
      porConfirmar: 1,
      solicitudesClientes: 0,
      confirmadas: 1,
      enEjecucion: 0,
      valorCotizadoTotal: 200000,
    });
  });

  it("separa las que pidió el cliente y cuenta las que siguen por confirmar", async () => {
    const uc = await crearCaso([
      { estado: "POR_CONFIRMAR" },
      { estado: "POR_CONFIRMAR", solicitadaPorCliente: true },
      { estado: "CONFIRMADA", solicitadaPorCliente: true },
    ]);

    const vista = await uc.ejecutar({ ...PAGINA, solicitadasPorCliente: true }, ADMIN);
    expect(vista.items.map((o) => o.id)).toEqual(["o-3", "o-2"]);
    expect(vista.items.every((o) => o.solicitadaPorCliente)).toBe(true);
    expect(vista.resumen.solicitudesClientes).toBe(1);
  });

  it("limita soloHoy al día calendario de Bogotá", async () => {
    const uc = await crearCaso([
      { fechaProgramada: "2026-11-21T04:59:59.999Z" },
      { fechaProgramada: "2026-11-21T05:00:00.000Z" },
      { fechaProgramada: "2026-11-22T04:59:59.999Z" },
      { fechaProgramada: "2026-11-22T05:00:00.000Z" },
      { fechaProgramada: null },
    ]);
    const hoy = await uc.ejecutar({ ...PAGINA, soloHoy: true }, ADMIN);
    expect(hoy.items.map((o) => o.id)).toEqual(["o-3", "o-2"]);
    expect(hoy.resumen.hoy).toBe(2);
  });

  it("busca sin tildes por número, cliente, dirección, municipio y servicio", async () => {
    const uc = await crearCaso([{}, {}], {
      "o-1": {
        cliente: { nombre: "José Pérez", telefono: "300" },
        sede: { nombre: null, direccion: "Avenida 9", municipio: "Medellín", linkMaps: null },
        servicioNombre: "Desratización",
      },
    });
    for (const q of ["jose perez", " AVENIDA ", "medellin", "desratizacion", "#1001", "1001"]) {
      const { items } = await uc.ejecutar({ ...PAGINA, q }, ADMIN);
      expect(items.map((o) => o.id), q).toEqual(["o-1"]);
    }
  });
});

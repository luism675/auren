import { beforeEach, describe, expect, it, vi } from "vitest";
import { ListarOrdenesCalendario } from "./application/list-calendar-orders";
import { ListarMisOrdenes } from "./application/list-my-orders";
import { ListarOrdenes } from "./application/list-orders";
import { crearRepoConOrdenes, reloj, TECNICO } from "./infrastructure/work-order-test-helpers";
import { InMemoryOrdenLecturaRepository } from "./infrastructure/in-memory-work-order-read-repository";

const { makeWorkorders } = vi.hoisted(() => ({ makeWorkorders: vi.fn() }));

vi.mock("./composition", () => ({ makeWorkorders }));
vi.mock("./server-audit", () => ({}));
vi.mock("@/modules/identity", () => ({ requireRole: async () => TECNICO }));

import { misOrdenes, ordenes } from "./server";

async function pedir(handler: typeof ordenes.GET, ruta: string) {
  const res = await handler(new Request(`http://localhost${ruta}`), {
    params: Promise.resolve({}),
  });
  return { status: res.status, body: await res.json() };
}

describe("listados de órdenes por HTTP", () => {
  beforeEach(async () => {
    const lectura = new InMemoryOrdenLecturaRepository(
      await crearRepoConOrdenes(Array.from({ length: 130 }, () => ({}))),
    );
    makeWorkorders.mockReturnValue({
      listarOrdenes: new ListarOrdenes(lectura, reloj),
      listarOrdenesCalendario: new ListarOrdenesCalendario(lectura, reloj),
      listarMisOrdenes: new ListarMisOrdenes(lectura, reloj),
    });
  });

  it("GET /api/mis-ordenes entrega todas las órdenes aunque le pidan una página", async () => {
    const { body } = await pedir(misOrdenes.GET, "/api/mis-ordenes?pagina=2&porPagina=10");
    expect(body.items).toHaveLength(130);
    expect(body.total).toBe(130);
    expect(Object.keys(body).sort()).toEqual(["items", "resumen", "total"]);
  });

  it("GET /api/ordenes pagina de 25 en 25 por defecto y limita el tamaño de página", async () => {
    const { body } = await pedir(ordenes.GET, "/api/ordenes");
    expect(body.items).toHaveLength(25);
    expect(body).toMatchObject({ total: 130, pagina: 1, porPagina: 25 });
    expect((await pedir(ordenes.GET, "/api/ordenes?porPagina=101")).status).toBe(422);
    expect((await pedir(ordenes.GET, "/api/ordenes?pagina=0")).status).toBe(422);
  });

  it("GET /api/ordenes con desde y hasta responde el calendario sin paginar", async () => {
    const desde = "desde=2026-11-01T05:00:00.000Z";
    const { body } = await pedir(ordenes.GET, `/api/ordenes?${desde}&hasta=2026-12-01T05:00:00.000Z`);
    expect(body.items).toHaveLength(130);
    expect(body.sinProgramar).toBe(0);
    expect((await pedir(ordenes.GET, `/api/ordenes?${desde}`)).status).toBe(422);
    expect((await pedir(ordenes.GET, "/api/ordenes?desde=ayer&hasta=hoy")).status).toBe(422);
  });
});

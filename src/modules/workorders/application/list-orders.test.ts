import { describe, expect, it } from "vitest";
import type { Clock } from "@/shared/application/clock";
import { OrdenServicio } from "../domain/work-order";
import { InMemoryOrdenRepository } from "../infrastructure/in-memory-work-order-repository";
import { ListarOrdenes } from "./list-orders";

const ahora = new Date("2026-11-21T15:00:00.000Z");
const clock: Clock = { ahora: () => ahora };

const deps = {
  clientes: {
    async obtenerResumen() {
      return null;
    },
    async existePorTelefono() {
      return false;
    },
    async obtenerSede() {
      return null;
    },
  },
  servicios: {
    async obtener() {
      return null;
    },
    async listarActivos() {
      return [];
    },
  },
  usuarios: {
    async listarTecnicos() {
      return [];
    },
    async obtenerNombre() {
      return "Técnico Demo";
    },
    async existeTecnicoActivo() {
      return true;
    },
  },
};

describe("ListarOrdenes", () => {
  it("aísla las órdenes y el resumen cuando el actor es TECNICO", async () => {
    const repo = new InMemoryOrdenRepository();
    await repo.guardar(
      OrdenServicio.crear({
        id: "o-1",
        numero: 1001,
        clienteId: "c-1",
        sedeId: "s-1",
        servicioId: "srv-1",
        tecnicoId: "tec-1",
        fechaProgramada: ahora,
        valorCotizado: 120000,
        observaciones: null,
        frecuenciaRefuerzoDias: 30,
        ahora,
      }),
    );
    await repo.guardar(
      OrdenServicio.crear({
        id: "o-2",
        numero: 1002,
        clienteId: "c-2",
        sedeId: "s-2",
        servicioId: "srv-1",
        tecnicoId: "tec-2",
        fechaProgramada: ahora,
        valorCotizado: 300000,
        observaciones: null,
        frecuenciaRefuerzoDias: 30,
        ahora,
      }),
    );

    const uc = new ListarOrdenes(repo, deps, clock);

    const vistaTec = await uc.ejecutar({}, { id: "tec-1", rol: "TECNICO" });
    expect(vistaTec.items.map((i) => i.id)).toEqual(["o-1"]);
    expect(vistaTec.resumen.valorCotizadoTotal).toBe(120000);

    const vistaAsesor = await uc.ejecutar({}, { id: "asesor-1", rol: "ASESOR" });
    expect(vistaAsesor.items).toHaveLength(2);
    expect(vistaAsesor.resumen.valorCotizadoTotal).toBe(420000);
  });
});

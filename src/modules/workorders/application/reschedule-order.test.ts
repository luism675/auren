import { describe, expect, it } from "vitest";
import type { ServiciosQuery } from "@/modules/catalog";
import type { ClientesQuery } from "@/modules/customers";
import type { UsuariosQuery } from "@/modules/identity";
import { ForbiddenError, NotFoundError, ValidationError } from "@/shared/domain/errors";
import { OrdenServicio } from "../domain/work-order";
import { InMemoryOrdenRepository } from "../infrastructure/in-memory-work-order-repository";
import { ReprogramarOrden } from "./reschedule-order";

const ahora = new Date("2026-11-21T15:00:00.000Z");

const deps: { clientes: ClientesQuery; servicios: ServiciosQuery; usuarios: UsuariosQuery } = {
  clientes: {
    async obtenerResumen() { return null; },
    async existePorTelefono() { return false; },
    async obtenerSede() { return null; },
  },
  servicios: {
    async obtener(id) {
      if (id !== "srv-1") return null;
      return {
        id: "srv-1", nombre: "Fumigación", descripcion: null,
        precioMinM2: null, precioMaxM2: null, frecuenciaRefuerzoDias: 30,
        activo: true,
      };
    },
    async listarActivos() { return []; },
  },
  usuarios: {
    async listarTecnicos() { return []; },
    async obtenerNombre() { return null; },
    async existeTecnicoActivo() { return false; },
  },
};

describe("ReprogramarOrden", () => {
  it("pasa orden CONFIRMADA a REPROGRAMADA y actualiza fechaProgramada y proximaVisita", async () => {
    const repo = new InMemoryOrdenRepository();
    await repo.guardar(
      OrdenServicio.crear({
        id: "ord-1", numero: 1001, clienteId: "cli-1", sedeId: "sede-1", servicioId: "srv-1",
        tecnicoId: null, fechaProgramada: ahora, valorCotizado: 120000,
        observaciones: null, frecuenciaRefuerzoDias: 30, ahora,
      }),
    );

    const uc = new ReprogramarOrden(repo, deps);
    const res = await uc.ejecutar(
      "ord-1",
      { fechaProgramada: "2026-11-28T09:30" },
      { id: "admin-1", rol: "ADMIN" },
    );

    expect(res.estado).toBe("REPROGRAMADA");
    expect(res.fechaProgramada).toBe("2026-11-28T14:30:00.000Z");
    expect(res.proximaVisita).toBe("2026-12-28T14:30:00.000Z");
  });

  it("valida rol, existencia, fecha válida y estado permitido", async () => {
    const repo = new InMemoryOrdenRepository();
    await repo.guardar(
      OrdenServicio.crear({
        id: "ord-por-confirmar", numero: 1001, clienteId: "cli-1", sedeId: "sede-1", servicioId: "srv-1",
        tecnicoId: null, estadoInicial: "POR_CONFIRMAR", fechaProgramada: null,
        valorCotizado: 120000, observaciones: null, frecuenciaRefuerzoDias: 30, ahora,
      }),
    );

    const uc = new ReprogramarOrden(repo, deps);

    await expect(
      uc.ejecutar("ord-por-confirmar", { fechaProgramada: "2026-11-28T09:30" }, { id: "tec-1", rol: "TECNICO" }),
    ).rejects.toThrow(ForbiddenError);
    await expect(
      uc.ejecutar("no-existe", { fechaProgramada: "2026-11-28T09:30" }, { id: "asesor-1", rol: "ASESOR" }),
    ).rejects.toThrow(NotFoundError);
    await expect(
      uc.ejecutar("ord-por-confirmar", { fechaProgramada: "mala" }, { id: "asesor-1", rol: "ASESOR" }),
    ).rejects.toThrow(ValidationError);
    await expect(
      uc.ejecutar("ord-por-confirmar", { fechaProgramada: "2026-11-28T09:30" }, { id: "asesor-1", rol: "ASESOR" }),
    ).rejects.toThrow(ValidationError);
  });
});

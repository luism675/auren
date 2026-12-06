import { describe, expect, it } from "vitest";
import type { ServiciosQuery } from "@/modules/catalog";
import type { ClientesQuery } from "@/modules/customers";
import type { UsuariosQuery } from "@/modules/identity";
import { ForbiddenError, NotFoundError, ValidationError } from "@/shared/domain/errors";
import { OrdenServicio } from "../domain/work-order";
import { InMemoryOrdenRepository } from "../infrastructure/in-memory-work-order-repository";
import { ProgramarOrden } from "./schedule-order";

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
        precioMinM2: null, precioMaxM2: null, frecuenciaRefuerzoDias: 60,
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

describe("ProgramarOrden", () => {
  it("confirma orden POR_CONFIRMAR, fija fechaProgramada y calcula proximaVisita", async () => {
    const repo = new InMemoryOrdenRepository();
    await repo.guardar(
      OrdenServicio.crear({
        id: "ord-1", numero: 1001, clienteId: "cli-1", sedeId: "sede-1", servicioId: "srv-1",
        tecnicoId: null, estadoInicial: "POR_CONFIRMAR", fechaProgramada: null,
        valorCotizado: 120000, observaciones: null, frecuenciaRefuerzoDias: 60, ahora,
      }),
    );

    const uc = new ProgramarOrden(repo, deps);
    const res = await uc.ejecutar(
      "ord-1",
      { fechaProgramada: "2026-11-24T14:00" },
      { id: "asesor-1", rol: "ASESOR" },
    );

    expect(res.estado).toBe("CONFIRMADA");
    expect(res.fechaProgramada).toBe("2026-11-24T19:00:00.000Z");
    expect(res.proximaVisita).toBe("2027-01-23T19:00:00.000Z");
  });

  it("valida rol, existencia, fecha válida y transición de estado", async () => {
    const repo = new InMemoryOrdenRepository();
    const confirmada = OrdenServicio.crear({
      id: "ord-1", numero: 1001, clienteId: "cli-1", sedeId: "sede-1", servicioId: "srv-1",
      tecnicoId: null, fechaProgramada: ahora, valorCotizado: 120000,
      observaciones: null, frecuenciaRefuerzoDias: 60, ahora,
    });
    await repo.guardar(confirmada);

    const uc = new ProgramarOrden(repo, deps);

    await expect(
      uc.ejecutar("ord-1", { fechaProgramada: "2026-11-24T14:00" }, { id: "tec-1", rol: "TECNICO" }),
    ).rejects.toThrow(ForbiddenError);
    await expect(
      uc.ejecutar("inexistente", { fechaProgramada: "2026-11-24T14:00" }, { id: "admin-1", rol: "ADMIN" }),
    ).rejects.toThrow(NotFoundError);
    await expect(
      uc.ejecutar("ord-1", { fechaProgramada: "fecha-invalida" }, { id: "admin-1", rol: "ADMIN" }),
    ).rejects.toThrow(ValidationError);
    await expect(
      uc.ejecutar("ord-1", { fechaProgramada: "2026-11-24T14:00" }, { id: "admin-1", rol: "ADMIN" }),
    ).rejects.toThrow(ValidationError);
  });
});

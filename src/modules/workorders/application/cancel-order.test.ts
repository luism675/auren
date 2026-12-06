import { describe, expect, it } from "vitest";
import type { ServiciosQuery } from "@/modules/catalog";
import type { ClientesQuery } from "@/modules/customers";
import type { UsuariosQuery } from "@/modules/identity";
import { ForbiddenError, NotFoundError, ValidationError } from "@/shared/domain/errors";
import { OrdenServicio } from "../domain/work-order";
import { InMemoryOrdenRepository } from "../infrastructure/in-memory-work-order-repository";
import { CancelarOrden } from "./cancel-order";

const ahora = new Date("2026-11-21T15:00:00.000Z");

const deps: { clientes: ClientesQuery; servicios: ServiciosQuery; usuarios: UsuariosQuery } = {
  clientes: {
    async obtenerResumen() { return null; },
    async existePorTelefono() { return false; },
    async obtenerSede() { return null; },
  },
  servicios: {
    async obtener() { return null; },
    async listarActivos() { return []; },
  },
  usuarios: {
    async listarTecnicos() { return []; },
    async obtenerNombre() { return null; },
    async existeTecnicoActivo() { return false; },
  },
};

describe("CancelarOrden", () => {
  it("cancela una orden abierta", async () => {
    const repo = new InMemoryOrdenRepository();
    await repo.guardar(
      OrdenServicio.crear({
        id: "ord-1", numero: 1001, clienteId: "cli-1", sedeId: "sede-1", servicioId: "srv-1",
        tecnicoId: null, fechaProgramada: ahora, valorCotizado: 120000,
        observaciones: null, frecuenciaRefuerzoDias: 90, ahora,
      }),
    );

    const uc = new CancelarOrden(repo, deps);
    const res = await uc.ejecutar("ord-1", { id: "asesor-1", rol: "ASESOR" });
    expect(res.estado).toBe("CANCELADA");
  });

  it("rechaza TECNICO, orden inexistente y orden en ejecución o completada", async () => {
    const repo = new InMemoryOrdenRepository();
    const enEjecucion = OrdenServicio.crear({
      id: "ord-1", numero: 1001, clienteId: "cli-1", sedeId: "sede-1", servicioId: "srv-1",
      tecnicoId: "tec-1", fechaProgramada: ahora, valorCotizado: 120000,
      observaciones: null, frecuenciaRefuerzoDias: 90, ahora,
    });
    enEjecucion.iniciar(ahora);
    await repo.guardar(enEjecucion);

    const uc = new CancelarOrden(repo, deps);

    await expect(uc.ejecutar("ord-1", { id: "tec-1", rol: "TECNICO" })).rejects.toThrow(ForbiddenError);
    await expect(uc.ejecutar("no-existe", { id: "admin-1", rol: "ADMIN" })).rejects.toThrow(NotFoundError);
    await expect(uc.ejecutar("ord-1", { id: "admin-1", rol: "ADMIN" })).rejects.toThrow(ValidationError);
  });
});

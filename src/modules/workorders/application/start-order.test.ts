import { describe, expect, it } from "vitest";
import type { ServiciosQuery } from "@/modules/catalog";
import type { ClientesQuery } from "@/modules/customers";
import type { UsuariosQuery } from "@/modules/identity";
import type { Clock } from "@/shared/application/clock";
import { ForbiddenError, NotFoundError, ValidationError } from "@/shared/domain/errors";
import { OrdenServicio } from "../domain/work-order";
import { InMemoryOrdenRepository } from "../infrastructure/in-memory-work-order-repository";
import { IniciarOrden } from "./start-order";

const ahora = new Date("2026-11-21T15:00:00.000Z");
const clock: Clock = { ahora: () => ahora };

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
    async obtenerNombre(id) { return id === "tec-1" ? "Carlos Ramírez" : null; },
    async existeTecnicoActivo() { return true; },
  },
};

describe("IniciarOrden", () => {
  it("inicia orden CONFIRMADA con técnico asignado y registra inicioReal", async () => {
    const repo = new InMemoryOrdenRepository();
    await repo.guardar(
      OrdenServicio.crear({
        id: "ord-1", numero: 1001, clienteId: "cli-1", sedeId: "sede-1", servicioId: "srv-1",
        tecnicoId: "tec-1", fechaProgramada: ahora, valorCotizado: 150000,
        observaciones: null, frecuenciaRefuerzoDias: 90, ahora,
      }),
    );

    const uc = new IniciarOrden(repo, deps, clock);
    const res = await uc.ejecutar("ord-1", { id: "tec-1", rol: "TECNICO" });

    expect(res.estado).toBe("EN_EJECUCION");
    const guardada = await repo.buscarPorId("ord-1");
    expect(guardada?.toRecord().inicioReal).toBe(ahora.toISOString());
  });

  it("permite ADMIN/ASESOR, bloquea TECNICO ajeno y exige técnico asignado", async () => {
    const repo = new InMemoryOrdenRepository();
    await repo.guardar(
      OrdenServicio.crear({
        id: "ord-1", numero: 1001, clienteId: "cli-1", sedeId: "sede-1", servicioId: "srv-1",
        tecnicoId: "tec-1", fechaProgramada: ahora, valorCotizado: 150000,
        observaciones: null, frecuenciaRefuerzoDias: 90, ahora,
      }),
    );
    await repo.guardar(
      OrdenServicio.crear({
        id: "ord-sin-tec", numero: 1002, clienteId: "cli-1", sedeId: "sede-1", servicioId: "srv-1",
        tecnicoId: null, fechaProgramada: ahora, valorCotizado: 150000,
        observaciones: null, frecuenciaRefuerzoDias: 90, ahora,
      }),
    );

    const uc = new IniciarOrden(repo, deps, clock);

    await expect(uc.ejecutar("ord-1", { id: "tec-2", rol: "TECNICO" })).rejects.toThrow(ForbiddenError);
    await expect(uc.ejecutar("no-existe", { id: "admin-1", rol: "ADMIN" })).rejects.toThrow(NotFoundError);
    await expect(uc.ejecutar("ord-sin-tec", { id: "asesor-1", rol: "ASESOR" })).rejects.toThrow(ValidationError);

    const resAsesor = await uc.ejecutar("ord-1", { id: "asesor-1", rol: "ASESOR" });
    expect(resAsesor.estado).toBe("EN_EJECUCION");
  });
});

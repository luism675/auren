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

  it("es idempotente si la orden ya está EN_EJECUCION o COMPLETADA y no sobrescribe inicioReal", async () => {
    const repo = new InMemoryOrdenRepository();
    const inicioOriginal = new Date("2026-11-21T13:00:00.000Z");
    const finOriginal = new Date("2026-11-21T14:30:00.000Z");

    const enEjecucion = OrdenServicio.crear({
      id: "ord-ej", numero: 1003, clienteId: "cli-1", sedeId: "sede-1", servicioId: "srv-1",
      tecnicoId: "tec-1", fechaProgramada: inicioOriginal, valorCotizado: 150000,
      observaciones: null, frecuenciaRefuerzoDias: 90, ahora: inicioOriginal,
    });
    enEjecucion.iniciar(inicioOriginal);
    await repo.guardar(enEjecucion);

    const completada = OrdenServicio.crear({
      id: "ord-comp", numero: 1004, clienteId: "cli-1", sedeId: "sede-1", servicioId: "srv-1",
      tecnicoId: "tec-1", fechaProgramada: inicioOriginal, valorCotizado: 150000,
      observaciones: null, frecuenciaRefuerzoDias: 90, ahora: inicioOriginal,
    });
    completada.iniciar(inicioOriginal);
    completada.finalizar("Listo", 90, finOriginal);
    await repo.guardar(completada);

    const uc = new IniciarOrden(repo, deps, clock);

    const resEj = await uc.ejecutar(
      "ord-ej",
      { id: "tec-1", rol: "TECNICO" },
      { ocurridoEn: "2026-11-21T16:00:00.000Z" },
    );
    expect(resEj.estado).toBe("EN_EJECUCION");
    expect((await repo.buscarPorId("ord-ej"))?.toRecord().inicioReal).toBe(
      inicioOriginal.toISOString(),
    );

    const resComp = await uc.ejecutar(
      "ord-comp",
      { id: "tec-1", rol: "TECNICO" },
      { ocurridoEn: "2026-11-21T16:00:00.000Z" },
    );
    expect(resComp.estado).toBe("COMPLETADA");
    expect((await repo.buscarPorId("ord-comp"))?.toRecord().inicioReal).toBe(
      inicioOriginal.toISOString(),
    );
  });

  it("usa ocurridoEn de campo cuando se informa en el DTO", async () => {
    const repo = new InMemoryOrdenRepository();
    await repo.guardar(
      OrdenServicio.crear({
        id: "ord-offline", numero: 1005, clienteId: "cli-1", sedeId: "sede-1", servicioId: "srv-1",
        tecnicoId: "tec-1", fechaProgramada: ahora, valorCotizado: 150000,
        observaciones: null, frecuenciaRefuerzoDias: 90, ahora,
      }),
    );

    const fechaCampo = "2026-11-21T13:20:00.000Z";
    const uc = new IniciarOrden(repo, deps, clock);
    const res = await uc.ejecutar(
      "ord-offline",
      { id: "tec-1", rol: "TECNICO" },
      { ocurridoEn: fechaCampo },
    );

    expect(res.estado).toBe("EN_EJECUCION");
    expect((await repo.buscarPorId("ord-offline"))?.toRecord().inicioReal).toBe(fechaCampo);
  });

  it("persiste coordenadas GPS de llegada cuando se envían en ubicacion", async () => {
    const repo = new InMemoryOrdenRepository();
    await repo.guardar(
      OrdenServicio.crear({
        id: "ord-gps", numero: 1006, clienteId: "cli-1", sedeId: "sede-1", servicioId: "srv-1",
        tecnicoId: "tec-1", fechaProgramada: ahora, valorCotizado: 150000,
        observaciones: null, frecuenciaRefuerzoDias: 90, ahora,
      }),
    );

    const uc = new IniciarOrden(repo, deps, clock);
    const res = await uc.ejecutar(
      "ord-gps",
      { id: "tec-1", rol: "TECNICO" },
      {
        ubicacion: { lat: 6.244203, lng: -75.581212, precisionM: 12 },
      },
    );

    expect(res.estado).toBe("EN_EJECUCION");
    expect(res.inicioReal).toBe(ahora.toISOString());
    expect(res.inicioLat).toBe(6.244203);
    expect(res.inicioLng).toBe(-75.581212);
    expect(res.inicioPrecisionM).toBe(12);
  });
});

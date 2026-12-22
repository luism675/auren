import { describe, expect, it, vi } from "vitest";
import type { ServiciosQuery } from "@/modules/catalog";
import type { ClientesQuery } from "@/modules/customers";
import type { UsuariosQuery } from "@/modules/identity";
import type { Clock } from "@/shared/application/clock";
import type { TransactionRunner } from "@/shared/application/transaction-runner";
import { ForbiddenError, NotFoundError, ValidationError } from "@/shared/domain/errors";
import { InMemoryEventBus } from "@/shared/infrastructure/events/in-memory-event-bus";
import { OrdenServicio } from "../domain/work-order";
import { InMemoryOrdenRepository } from "../infrastructure/in-memory-work-order-repository";
import { FinalizarOrden, type OrdenFinalizadaEvent } from "./finish-order";

const inicio = new Date("2026-11-21T14:00:00.000Z");
const fin = new Date("2026-11-21T16:30:00.000Z");
const clock: Clock = { ahora: () => fin };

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
        id: "srv-1", nombre: "Fumigación residencial", descripcion: null,
        precioMinM2: 1500, precioMaxM2: 2500, frecuenciaRefuerzoDias: 90,
        activo: true,
      };
    },
    async listarActivos() { return []; },
  },
  usuarios: {
    async listarTecnicos() { return []; },
    async obtenerNombre(id) { return id === "tec-1" ? "Carlos Ramírez" : null; },
    async existeTecnicoActivo() { return true; },
  },
};

const sinTransaccion: TransactionRunner = { ejecutar: (trabajo) => trabajo() };

describe("FinalizarOrden", () => {
  it("finaliza la orden, guarda observacionFinal/proximaVisita y publica OrdenFinalizada", async () => {
    const repo = new InMemoryOrdenRepository();
    const orden = OrdenServicio.crear({
      id: "ord-1", numero: 1001, clienteId: "cli-1", sedeId: "sede-1", servicioId: "srv-1",
      tecnicoId: "tec-1", fechaProgramada: inicio, valorCotizado: 200000, descuentoValor: 20000,
      observaciones: null, frecuenciaRefuerzoDias: 90, ahora: inicio,
    });
    orden.iniciar(inicio);
    await repo.guardar(orden);

    const bus = new InMemoryEventBus();
    const eventos: OrdenFinalizadaEvent[] = [];
    bus.subscribe<OrdenFinalizadaEvent>("OrdenFinalizada", (e) => {
      eventos.push(e);
    });

    const uc = new FinalizarOrden(repo, deps, clock, bus, sinTransaccion);
    const res = await uc.ejecutar(
      "ord-1",
      { observacionFinal: "Aplicación completa en cocina y bodega" },
      { id: "tec-1", rol: "TECNICO" },
    );

    expect(res.estado).toBe("COMPLETADA");
    expect(res.observacionFinal).toBe("Aplicación completa en cocina y bodega");
    expect(res.proximaVisita).toBe("2027-02-19T16:30:00.000Z");

    const guardada = await repo.buscarPorId("ord-1");
    expect(guardada?.toRecord().finReal).toBe(fin.toISOString());

    expect(eventos).toHaveLength(1);
    expect(eventos[0]).toEqual({
      type: "OrdenFinalizada",
      occurredAt: fin,
      payload: {
        ordenId: "ord-1",
        ordenNumero: 1001,
        clienteId: "cli-1",
        valorCotizado: 180000,
      },
    });
  });

  it("bloquea TECNICO ajeno, orden inexistente y estado inválido", async () => {
    const repo = new InMemoryOrdenRepository();
    await repo.guardar(
      OrdenServicio.crear({
        id: "ord-1", numero: 1001, clienteId: "cli-1", sedeId: "sede-1", servicioId: "srv-1",
        tecnicoId: "tec-1", fechaProgramada: inicio, valorCotizado: 150000,
        observaciones: null, frecuenciaRefuerzoDias: 90, ahora: inicio,
      }),
    );

    const uc = new FinalizarOrden(repo, deps, clock, new InMemoryEventBus(), sinTransaccion);

    await expect(uc.ejecutar("ord-1", {}, { id: "tec-2", rol: "TECNICO" })).rejects.toThrow(ForbiddenError);
    await expect(uc.ejecutar("no-existe", {}, { id: "admin-1", rol: "ADMIN" })).rejects.toThrow(NotFoundError);
    await expect(uc.ejecutar("ord-1", {}, { id: "admin-1", rol: "ADMIN" })).rejects.toThrow(ValidationError);
  });

  it("es idempotente si la orden ya está COMPLETADA y republica con la fecha original para reparar el cobro", async () => {
    const repo = new InMemoryOrdenRepository();
    const orden = OrdenServicio.crear({
      id: "ord-idem", numero: 1002, clienteId: "cli-1", sedeId: "sede-1", servicioId: "srv-1",
      tecnicoId: "tec-1", fechaProgramada: inicio, valorCotizado: 150000,
      observaciones: null, frecuenciaRefuerzoDias: 90, ahora: inicio,
    });
    orden.iniciar(inicio);
    await repo.guardar(orden);

    const bus = new InMemoryEventBus();
    const publishSpy = vi.spyOn(bus, "publish");

    const uc = new FinalizarOrden(repo, deps, clock, bus, sinTransaccion);
    const primera = await uc.ejecutar(
      "ord-idem",
      { observacionFinal: "Trabajo terminado" },
      { id: "tec-1", rol: "TECNICO" },
    );
    const segunda = await uc.ejecutar(
      "ord-idem",
      { observacionFinal: "Reintento offline", ocurridoEn: "2026-11-21T19:00:00.000Z" },
      { id: "tec-1", rol: "TECNICO" },
    );

    expect(primera.estado).toBe("COMPLETADA");
    expect(segunda.estado).toBe("COMPLETADA");
    expect(segunda.observacionFinal).toBe("Trabajo terminado");
    expect((await repo.buscarPorId("ord-idem"))?.toRecord().finReal).toBe(fin.toISOString());
    expect(publishSpy).toHaveBeenCalledTimes(2);
    expect(publishSpy.mock.calls[1]?.[0].occurredAt).toEqual(fin);
  });

  it("usa ocurridoEn de campo para finReal, proximaVisita y occurredAt del evento", async () => {
    const repo = new InMemoryOrdenRepository();
    const orden = OrdenServicio.crear({
      id: "ord-campo", numero: 1003, clienteId: "cli-1", sedeId: "sede-1", servicioId: "srv-1",
      tecnicoId: "tec-1", fechaProgramada: inicio, valorCotizado: 180000,
      observaciones: null, frecuenciaRefuerzoDias: 90, ahora: inicio,
    });
    orden.iniciar(inicio);
    await repo.guardar(orden);

    const bus = new InMemoryEventBus();
    const eventos: OrdenFinalizadaEvent[] = [];
    bus.subscribe<OrdenFinalizadaEvent>("OrdenFinalizada", (e) => {
      eventos.push(e);
    });

    const fechaCampo = "2026-11-21T15:10:00.000Z";
    const uc = new FinalizarOrden(repo, deps, clock, bus, sinTransaccion);
    const res = await uc.ejecutar(
      "ord-campo",
      { observacionFinal: "Reportado sin señal", ocurridoEn: fechaCampo },
      { id: "tec-1", rol: "TECNICO" },
    );

    expect(res.estado).toBe("COMPLETADA");
    expect((await repo.buscarPorId("ord-campo"))?.toRecord().finReal).toBe(fechaCampo);
    expect(res.proximaVisita).toBe("2027-02-19T15:10:00.000Z");
    expect(eventos).toHaveLength(1);
    expect(eventos[0]?.occurredAt).toEqual(new Date(fechaCampo));
  });

  it("guarda coordenadas GPS de salida y notaPago recortada al finalizar", async () => {
    const repo = new InMemoryOrdenRepository();
    const orden = OrdenServicio.crear({
      id: "ord-gps-fin", numero: 1004, clienteId: "cli-1", sedeId: "sede-1", servicioId: "srv-1",
      tecnicoId: "tec-1", fechaProgramada: inicio, valorCotizado: 180000,
      observaciones: null, frecuenciaRefuerzoDias: 90, ahora: inicio,
    });
    orden.iniciar(inicio, { lat: 6.2442, lng: -75.5812, precisionM: 15 });
    await repo.guardar(orden);

    const uc = new FinalizarOrden(repo, deps, clock, new InMemoryEventBus(), sinTransaccion);
    const res = await uc.ejecutar(
      "ord-gps-fin",
      {
        observacionFinal: "Tratamiento finalizado",
        notaPago: "  Cliente pagó por Nequi al número de la empresa  ",
        ubicacion: { lat: 6.2445, lng: -75.5815, precisionM: 9 },
      },
      { id: "tec-1", rol: "TECNICO" },
    );

    expect(res.estado).toBe("COMPLETADA");
    expect(res.finReal).toBe(fin.toISOString());
    expect(res.finLat).toBe(6.2445);
    expect(res.finLng).toBe(-75.5815);
    expect(res.finPrecisionM).toBe(9);
    expect(res.notaPago).toBe("Cliente pagó por Nequi al número de la empresa");
  });

  it("guarda la orden y publica el evento dentro de la misma transacción, y propaga el fallo", async () => {
    const repo = new InMemoryOrdenRepository();
    const orden = OrdenServicio.crear({
      id: "ord-tx", numero: 1005, clienteId: "cli-1", sedeId: "sede-1", servicioId: "srv-1",
      tecnicoId: "tec-1", fechaProgramada: inicio, valorCotizado: 180000,
      observaciones: null, frecuenciaRefuerzoDias: 90, ahora: inicio,
    });
    orden.iniciar(inicio);
    await repo.guardar(orden);

    let activa = false;
    const pasos: string[] = [];
    const transaccion: TransactionRunner = {
      async ejecutar(trabajo) {
        activa = true;
        try {
          return await trabajo();
        } finally {
          activa = false;
        }
      },
    };
    vi.spyOn(repo, "guardar").mockImplementation(async () => {
      pasos.push(`guardar:${activa}`);
    });
    const bus = new InMemoryEventBus();
    bus.subscribe("OrdenFinalizada", () => {
      pasos.push(`cobro:${activa}`);
      throw new Error("falló el cobro");
    });

    const uc = new FinalizarOrden(repo, deps, clock, bus, transaccion);
    await expect(uc.ejecutar("ord-tx", {}, { id: "tec-1", rol: "TECNICO" })).rejects.toThrow("falló el cobro");
    expect(pasos).toEqual(["guardar:true", "cobro:true"]);
  });
});

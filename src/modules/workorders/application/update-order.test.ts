import { describe, expect, it } from "vitest";
import type { ServiciosQuery } from "@/modules/catalog";
import type { ClientesQuery } from "@/modules/customers";
import type { UsuariosQuery } from "@/modules/identity";
import { ForbiddenError, NotFoundError, ValidationError } from "@/shared/domain/errors";
import { OrdenServicio } from "../domain/work-order";
import { InMemoryOrdenRepository } from "../infrastructure/in-memory-work-order-repository";
import { ActualizarOrden } from "./update-order";

const ahora = new Date("2026-11-21T15:00:00.000Z");

const deps: { clientes: ClientesQuery; servicios: ServiciosQuery; usuarios: UsuariosQuery } = {
  clientes: {
    async obtenerResumen() { return null; },
    async existePorTelefono() { return false; },
    async obtenerSede(sedeId) {
      if (sedeId !== "sede-1") return null;
      return {
        cliente: {
          id: "cli-1", tipo: "PERSONA", nombre: "Camila", apellido: "Salazar",
          razonSocial: null, documento: null, telefono: "3146723309", correo: null,
          codigoReferido: "CAMI01", aceptaContacto: true, consentimientoEn: null,
          notas: null, createdAt: "2026-11-01T10:00:00.000Z", sedes: [],
        },
        sede: {
          id: "sede-1", nombre: "Casa", direccion: "Calle 38 Sur # 27-90",
          barrio: null, municipio: "Envigado", linkMaps: null, tipoLugar: null,
          areaM2: 100, contactoNombre: null, contactoTelefono: null, notas: null, activa: true,
        },
      };
    },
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
    async existeTecnicoActivo(id) { return id === "tec-1"; },
  },
};

const dtoBase = {
  tecnicoId: "tec-1",
  fechaProgramada: "2026-11-25T10:00",
  valorCotizado: 200000,
  descuentoValor: 20000,
  cuponCodigo: "promo10",
  metodoPagoAcordado: "TRANSFERENCIA" as const,
  estadoPago: "PARCIAL" as const,
  valorPagado: 80000,
  observaciones: "Confirmado con portero",
};

describe("ActualizarOrden", () => {
  it("actualiza técnico, fecha, descuento, pago y recalcula proximaVisita", async () => {
    const repo = new InMemoryOrdenRepository();
    await repo.guardar(
      OrdenServicio.crear({
        id: "ord-1", numero: 1001, clienteId: "cli-1", sedeId: "sede-1", servicioId: "srv-1",
        tecnicoId: null, estadoInicial: "POR_CONFIRMAR", fechaProgramada: null,
        valorCotizado: 150000, observaciones: null, frecuenciaRefuerzoDias: 90, ahora,
      }),
    );

    const uc = new ActualizarOrden(repo, deps);
    const res = await uc.ejecutar("ord-1", dtoBase, { id: "asesor-1", rol: "ASESOR" });

    expect(res.tecnico?.id).toBe("tec-1");
    expect(res.tecnico?.nombre).toBe("Carlos Ramírez");
    expect(res.cuponCodigo).toBe("PROMO10");
    expect(res.totalFinal).toBe(180000);
    expect(res.valorPagado).toBe(80000);
    expect(res.saldoPendiente).toBe(100000);
    expect(res.proximaVisita).not.toBeNull();
    expect(res.observaciones).toBe("Confirmado con portero");
  });

  it("rechaza TECNICO, orden inexistente, técnico inexistente y cita cerrada", async () => {
    const repo = new InMemoryOrdenRepository();
    const confirmada = OrdenServicio.crear({
      id: "ord-1", numero: 1001, clienteId: "cli-1", sedeId: "sede-1", servicioId: "srv-1",
      tecnicoId: "tec-1", fechaProgramada: ahora, valorCotizado: 150000,
      observaciones: null, frecuenciaRefuerzoDias: 90, ahora,
    });
    const cerrada = OrdenServicio.crear({
      id: "ord-2", numero: 1002, clienteId: "cli-1", sedeId: "sede-1", servicioId: "srv-1",
      tecnicoId: "tec-1", fechaProgramada: ahora, valorCotizado: 150000,
      observaciones: null, frecuenciaRefuerzoDias: 90, ahora,
    });
    cerrada.iniciar(ahora);
    cerrada.finalizar("Ok", 90, ahora);
    await repo.guardar(confirmada);
    await repo.guardar(cerrada);

    const uc = new ActualizarOrden(repo, deps);

    await expect(uc.ejecutar("ord-1", dtoBase, { id: "tec-1", rol: "TECNICO" })).rejects.toThrow(ForbiddenError);
    await expect(uc.ejecutar("no-existe", dtoBase, { id: "admin-1", rol: "ADMIN" })).rejects.toThrow(NotFoundError);
    await expect(
      uc.ejecutar("ord-1", { ...dtoBase, tecnicoId: "tec-inexistente" }, { id: "admin-1", rol: "ADMIN" }),
    ).rejects.toThrow(NotFoundError);
    await expect(
      uc.ejecutar("ord-1", { ...dtoBase, fechaProgramada: "" }, { id: "admin-1", rol: "ADMIN" }),
    ).rejects.toThrow(ValidationError);
    await expect(uc.ejecutar("ord-2", dtoBase, { id: "admin-1", rol: "ADMIN" })).rejects.toThrow(ValidationError);
  });
});

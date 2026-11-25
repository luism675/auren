import { describe, expect, it } from "vitest";
import type { OrdenesQuery } from "@/modules/workorders";
import type { IdGenerator } from "@/shared/application/id-generator";
import { InMemoryCobroRepository } from "../infrastructure/in-memory-charge-repository";
import { CrearCobroAlFinalizarOrden } from "./create-charge-on-order-finished";

const ids: IdGenerator = { nuevo: () => "cobro-auto-1" };

const ordenesQuery: OrdenesQuery = {
  async obtenerDetalle(id) {
    if (id !== "ord-1") return null;
    return {
      id: "ord-1",
      numero: 1050,
      estado: "COMPLETADA",
      fechaProgramada: "2026-11-21T14:00:00.000Z",
      valorCotizado: 250000,
      descuentoValor: 0,
      totalFinal: 250000,
      cuponCodigo: null,
      metodoPagoAcordado: null,
      estadoPago: "PENDIENTE",
      valorPagado: 0,
      saldoPendiente: 250000,
      observaciones: null,
      proximaVisita: null,
      createdAt: "2026-11-20T14:00:00.000Z",
      cliente: { id: "cli-1", nombre: "Restaurante La Fogata", telefono: "3005148899" },
      sede: { id: "s-1", nombre: null, direccion: "Circular 74", municipio: "Medellín", linkMaps: null },
      servicio: { id: "srv-1", nombre: "Fumigación comercial", requiereCertificado: true },
      tecnico: null,
    };
  },
  async listarPorCliente() {
    return [];
  },
  async listarProximasVisitas() {
    return [];
  },
};

describe("CrearCobroAlFinalizarOrden", () => {
  it("crea cobro PENDIENTE de forma idempotente al recibir OrdenFinalizada", async () => {
    const repo = new InMemoryCobroRepository();
    const uc = new CrearCobroAlFinalizarOrden(repo, ordenesQuery, ids);

    const evento = {
      type: "OrdenFinalizada" as const,
      occurredAt: new Date("2026-11-21T15:00:00.000Z"),
      payload: {
        ordenId: "ord-1",
        ordenNumero: 1050,
        clienteId: "cli-1",
        valorCotizado: 250000,
        requiereCertificado: true,
      },
    };

    await uc.ejecutar(evento);
    await uc.ejecutar(evento);

    const todos = await repo.listarTodos();
    expect(todos).toHaveLength(1);
    expect(todos[0]?.toDto().valor).toBe(250000);
    expect(todos[0]?.toDto().estadoCaja).toBe("PENDIENTE");
  });
});

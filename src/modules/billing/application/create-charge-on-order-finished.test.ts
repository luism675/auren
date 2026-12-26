import { describe, expect, it } from "vitest";
import type { OrdenesQuery } from "@/modules/workorders";
import type { OrdenListaDto } from "@/modules/workorders/contracts";
import type { IdGenerator } from "@/shared/application/id-generator";
import { InMemoryCobroRepository } from "../infrastructure/in-memory-charge-repository";
import { CrearCobroAlFinalizarOrden } from "./create-charge-on-order-finished";

function crearIds(): IdGenerator {
  let secuencia = 0;
  return {
    nuevo: () => `cobro-auto-${++secuencia}`,
  };
}

function crearDetalleOrden(overrides: Partial<OrdenListaDto> = {}): OrdenListaDto {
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
    solicitadaPorCliente: false,
    createdAt: "2026-11-20T14:00:00.000Z",
    cliente: { id: "cli-1", nombre: "Restaurante La Fogata", telefono: "3005148899" },
    sede: {
      id: "s-1",
      nombre: null,
      direccion: "Circular 74",
      municipio: "Medellín",
      linkMaps: null,
    },
    servicio: { id: "srv-1", nombre: "Fumigación comercial" },
    tecnico: null,
    ...overrides,
  };
}

function crearOrdenesQuery(detalles: Record<string, OrdenListaDto>): OrdenesQuery {
  // El caso de uso solo consulta el detalle de la orden.
  const query: Pick<OrdenesQuery, "obtenerDetalle"> = {
    async obtenerDetalle(id) {
      return detalles[id] ?? null;
    },
  };
  return query as OrdenesQuery;
}

describe("CrearCobroAlFinalizarOrden", () => {
  it("crea cobro PENDIENTE al recibir OrdenFinalizada sin pagos previos", async () => {
    const repo = new InMemoryCobroRepository();
    const uc = new CrearCobroAlFinalizarOrden(
      repo,
      crearOrdenesQuery({ "ord-1": crearDetalleOrden() }),
      crearIds(),
    );

    await uc.ejecutar({
      type: "OrdenFinalizada",
      occurredAt: new Date("2026-11-21T15:00:00.000Z"),
      payload: {
        ordenId: "ord-1",
        ordenNumero: 1050,
        clienteId: "cli-1",
        valorCotizado: 250000,
      },
    });

    const todos = await repo.listarTodos();
    expect(todos).toHaveLength(1);
    const dto = todos[0]!.toDto();
    expect(dto.valor).toBe(250000);
    expect(dto.valorPagado).toBe(0);
    expect(dto.estadoCaja).toBe("PENDIENTE");
    expect(dto.abonos).toEqual([]);
  });

  it("respeta el descuento usando totalFinal en lugar de valorCotizado", async () => {
    const repo = new InMemoryCobroRepository();
    const uc = new CrearCobroAlFinalizarOrden(
      repo,
      crearOrdenesQuery({
        "ord-desc": crearDetalleOrden({
          id: "ord-desc",
          numero: 1051,
          valorCotizado: 250000,
          descuentoValor: 50000,
          totalFinal: 200000,
          saldoPendiente: 200000,
        }),
      }),
      crearIds(),
    );

    await uc.ejecutar({
      type: "OrdenFinalizada",
      occurredAt: new Date("2026-11-21T15:00:00.000Z"),
      payload: {
        ordenId: "ord-desc",
        ordenNumero: 1051,
        clienteId: "cli-1",
        valorCotizado: 250000,
      },
    });

    const cobro = await repo.buscarPorOrdenId("ord-desc");
    expect(cobro).not.toBeNull();
    expect(cobro?.toDto().valor).toBe(200000);
    expect(cobro?.toDto().estadoCaja).toBe("PENDIENTE");
  });

  it("sincroniza abono inicial cuando la orden tiene estadoPago PARCIAL", async () => {
    const repo = new InMemoryCobroRepository();
    const uc = new CrearCobroAlFinalizarOrden(
      repo,
      crearOrdenesQuery({
        "ord-parcial": crearDetalleOrden({
          id: "ord-parcial",
          numero: 1052,
          valorCotizado: 300000,
          descuentoValor: 20000,
          totalFinal: 280000,
          estadoPago: "PARCIAL",
          valorPagado: 100000,
          saldoPendiente: 180000,
          metodoPagoAcordado: "TRANSFERENCIA",
        }),
      }),
      crearIds(),
    );

    const occurredAt = new Date("2026-11-21T16:30:00.000Z");
    await uc.ejecutar({
      type: "OrdenFinalizada",
      occurredAt,
      payload: {
        ordenId: "ord-parcial",
        ordenNumero: 1052,
        clienteId: "cli-1",
        valorCotizado: 300000,
      },
    });

    const cobro = await repo.buscarPorOrdenId("ord-parcial");
    expect(cobro).not.toBeNull();
    const dto = cobro!.toDto();
    expect(dto.estadoCaja).toBe("PARCIAL");
    expect(dto.valor).toBe(280000);
    expect(dto.valorPagado).toBe(100000);
    expect(cobro?.saldoPendiente).toBe(180000);
    expect(dto.metodo).toBe("TRANSFERENCIA");
    expect(dto.abonos).toEqual([
      {
        id: "cobro-auto-2",
        monto: 100000,
        metodo: "TRANSFERENCIA",
        referencia: null,
        pagadoEn: occurredAt.toISOString(),
      },
    ]);
  });

  it("sincroniza abono completo cuando la orden tiene estadoPago PAGADO", async () => {
    const repo = new InMemoryCobroRepository();
    const uc = new CrearCobroAlFinalizarOrden(
      repo,
      crearOrdenesQuery({
        "ord-pagado": crearDetalleOrden({
          id: "ord-pagado",
          numero: 1053,
          valorCotizado: 220000,
          descuentoValor: 20000,
          totalFinal: 200000,
          estadoPago: "PAGADO",
          valorPagado: 200000,
          saldoPendiente: 0,
          metodoPagoAcordado: "EFECTIVO",
        }),
      }),
      crearIds(),
    );

    const occurredAt = new Date("2026-11-21T17:00:00.000Z");
    await uc.ejecutar({
      type: "OrdenFinalizada",
      occurredAt,
      payload: {
        ordenId: "ord-pagado",
        ordenNumero: 1053,
        clienteId: "cli-1",
        valorCotizado: 220000,
      },
    });

    const cobro = await repo.buscarPorOrdenId("ord-pagado");
    expect(cobro).not.toBeNull();
    const dto = cobro!.toDto();
    expect(dto.estadoCaja).toBe("PAGADO");
    expect(dto.valor).toBe(200000);
    expect(dto.valorPagado).toBe(200000);
    expect(cobro?.saldoPendiente).toBe(0);
    expect(dto.metodo).toBe("EFECTIVO");
    expect(dto.pagadoEn).toBe(occurredAt.toISOString());
    expect(dto.abonos).toEqual([
      {
        id: "cobro-auto-2",
        monto: 200000,
        metodo: "EFECTIVO",
        referencia: null,
        pagadoEn: occurredAt.toISOString(),
      },
    ]);
  });

  it("es idempotente cuando el evento OrdenFinalizada se recibe dos veces", async () => {
    const repo = new InMemoryCobroRepository();
    const uc = new CrearCobroAlFinalizarOrden(
      repo,
      crearOrdenesQuery({
        "ord-1": crearDetalleOrden({
          estadoPago: "PAGADO",
          valorPagado: 250000,
          saldoPendiente: 0,
          metodoPagoAcordado: "TARJETA",
        }),
      }),
      crearIds(),
    );

    const evento = {
      type: "OrdenFinalizada" as const,
      occurredAt: new Date("2026-11-21T15:00:00.000Z"),
      payload: {
        ordenId: "ord-1",
        ordenNumero: 1050,
        clienteId: "cli-1",
        valorCotizado: 250000,
      },
    };

    await uc.ejecutar(evento);
    await uc.ejecutar(evento);

    const todos = await repo.listarTodos();
    expect(todos).toHaveLength(1);
    expect(todos[0]?.toDto().abonos).toHaveLength(1);
  });
});

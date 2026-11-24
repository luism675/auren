import { makeOrdenesQuery, type OrdenFinalizadaEvent } from "@/modules/workorders";
import { SystemClock } from "@/shared/application/clock";
import { UuidGenerator } from "@/shared/application/id-generator";
import { getEventBus } from "@/shared/infrastructure/events/in-memory-event-bus";
import { CrearCobroAlFinalizarOrden } from "./application/create-charge-on-order-finished";
import { ListarMovimientosCaja } from "./application/list-cashflow";
import { RegistrarPago } from "./application/record-payment";
import { ActualizarNumeroFactura } from "./application/update-invoice";
import type { MovimientoCajaDto } from "./contracts";
import { MockCobroRepository } from "./infrastructure/mock-charge-repository";

/** Puerto de solo lectura para consultar totales y cobros desde otros slices. */
export interface CobrosQuery {
  totalPendiente(): Promise<number>;
  obtenerPorOrden(ordenId: string): Promise<MovimientoCajaDto | null>;
}

function registrarSuscripciones(repo: MockCobroRepository): void {
  const listener = new CrearCobroAlFinalizarOrden(repo, makeOrdenesQuery(), new UuidGenerator());
  getEventBus().subscribe<OrdenFinalizadaEvent>(
    "OrdenFinalizada",
    (event) => listener.ejecutar(event),
    "billing:crear-cobro",
  );
}

/** Fábrica principal de casos de uso del slice billing. */
export function makeBilling() {
  const repo = new MockCobroRepository();
  const clock = new SystemClock();
  registrarSuscripciones(repo);

  return {
    listarMovimientosCaja: new ListarMovimientosCaja(repo),
    registrarPago: new RegistrarPago(repo, clock),
    actualizarNumeroFactura: new ActualizarNumeroFactura(repo),
  };
}

/** Fábrica del puerto de consulta de cobros para otros slices. */
export function makeCobrosQuery(): CobrosQuery {
  const repo = new MockCobroRepository();
  registrarSuscripciones(repo);

  return {
    async totalPendiente() {
      const todos = await repo.listarTodos();
      return todos
        .filter((c) => c.estadoCaja === "PENDIENTE")
        .reduce((acc, c) => acc + c.valor, 0);
    },
    async obtenerPorOrden(ordenId: string) {
      const cobro = await repo.buscarPorOrdenId(ordenId);
      return cobro ? cobro.toDto() : null;
    },
  };
}

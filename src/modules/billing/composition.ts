import { makeOrdenesQuery, type OrdenFinalizadaEvent } from "@/modules/workorders";
import { SystemClock } from "@/shared/application/clock";
import { UuidGenerator } from "@/shared/application/id-generator";
import { getEventBus } from "@/shared/infrastructure/events/in-memory-event-bus";
import { makeFileStorage } from "@/shared/infrastructure/storage/file-storage-factory";
import { aMovimientoCajaDto } from "./application/charge-mapper";
import { CrearCobroAlFinalizarOrden } from "./application/create-charge-on-order-finished";
import { ObtenerCobroPorOrden } from "./application/get-charge-by-order";
import { ListarMovimientosCaja } from "./application/list-cashflow";
import { RegistrarPago } from "./application/record-payment";
import { EliminarFacturaFoto } from "./application/remove-invoice-photo";
import { ActualizarNumeroFactura } from "./application/update-invoice";
import { SubirFacturaFoto } from "./application/upload-invoice-photo";
import type { MovimientoCajaDto } from "./contracts";
import type { CobroRepository } from "./domain/charge-repository";
import { PrismaCobroRepository } from "./infrastructure/prisma-charge-repository";

/** Puerto de solo lectura para consultar totales y cobros desde otros slices. */
export interface CobrosQuery {
  totalPendiente(): Promise<number>;
  obtenerPorOrden(ordenId: string): Promise<MovimientoCajaDto | null>;
  listarMovimientos(): Promise<MovimientoCajaDto[]>;
}

function registrarSuscripciones(repo: CobroRepository): void {
  const listener = new CrearCobroAlFinalizarOrden(repo, makeOrdenesQuery(), new UuidGenerator());
  getEventBus().subscribe<OrdenFinalizadaEvent>(
    "OrdenFinalizada",
    (event) => listener.ejecutar(event),
    "billing:crear-cobro",
  );
}

/** Registra explícitamente los suscriptores del slice billing en el EventBus. */
export function registerBillingSubscribers(): void {
  registrarSuscripciones(new PrismaCobroRepository());
}

/** Fábrica principal de casos de uso del slice billing. */
export function makeBilling() {
  const repo = new PrismaCobroRepository();
  const clock = new SystemClock();
  registrarSuscripciones(repo);

  return {
    listarMovimientosCaja: new ListarMovimientosCaja(repo),
    obtenerCobroPorOrden: new ObtenerCobroPorOrden(repo),
    registrarPago: new RegistrarPago(repo, clock),
    actualizarNumeroFactura: new ActualizarNumeroFactura(repo),
    subirFacturaFoto: new SubirFacturaFoto(repo, makeFileStorage()),
    eliminarFacturaFoto: new EliminarFacturaFoto(repo, makeFileStorage()),
  };
}

/** Fábrica del puerto de consulta de cobros para otros slices. */
export function makeCobrosQuery(): CobrosQuery {
  const repo = new PrismaCobroRepository();
  registrarSuscripciones(repo);

  return {
    async totalPendiente() {
      const todos = await repo.listarTodos();
      return todos
        .filter((c) => c.estadoCaja === "PENDIENTE" || c.estadoCaja === "PARCIAL")
        .reduce((acc, c) => acc + c.saldoPendiente, 0);
    },
    async obtenerPorOrden(ordenId: string) {
      const cobro = await repo.buscarPorOrdenId(ordenId);
      return cobro ? aMovimientoCajaDto(cobro.toDto()) : null;
    },
    async listarMovimientos() {
      return (await repo.listarTodos()).map((c) => aMovimientoCajaDto(c.toDto()));
    },
  };
}

import { makeOrdenesQuery, type OrdenFinalizadaEvent } from "@/modules/workorders";
import { SystemClock } from "@/shared/application/clock";
import { UuidGenerator } from "@/shared/application/id-generator";
import { getEventBus } from "@/shared/infrastructure/events/in-memory-event-bus";
import { makeFileStorage } from "@/shared/infrastructure/storage/file-storage-factory";
import { aMovimientoCajaDto } from "./application/charge-mapper";
import { CrearCobroAlFinalizarOrden } from "./application/create-charge-on-order-finished";
import { ObtenerMovimientoCaja } from "./application/get-charge";
import { ObtenerCobroPorOrden } from "./application/get-charge-by-order";
import { ListarMovimientosCaja } from "./application/list-cashflow";
import { PrepararSubidaFacturas } from "./application/prepare-invoice-uploads";
import { RegistrarPago } from "./application/record-payment";
import { EliminarFacturaFoto } from "./application/remove-invoice-photo";
import { ActualizarNumeroFactura } from "./application/update-invoice";
import { SubirFacturaFoto } from "./application/upload-invoice-photo";
import type { MovimientoCajaDto, TotalesCobros } from "./contracts";
import type { CobroRepository } from "./domain/charge-repository";
import { PrismaCobroRepository } from "./infrastructure/prisma-charge-repository";
import { PrismaCajaQuery } from "./infrastructure/prisma-cashflow-query";

/** Puerto de solo lectura para consultar totales y cobros desde otros slices. */
export interface CobrosQuery {
  /** Totales de caja; el rango incluye `desde` y excluye `hasta`. */
  obtenerTotales(rango: { desde: Date; hasta: Date }): Promise<TotalesCobros>;
  obtenerPorOrden(ordenId: string): Promise<MovimientoCajaDto | null>;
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
    listarMovimientosCaja: new ListarMovimientosCaja(new PrismaCajaQuery()),
    obtenerMovimientoCaja: new ObtenerMovimientoCaja(repo),
    obtenerCobroPorOrden: new ObtenerCobroPorOrden(repo),
    registrarPago: new RegistrarPago(repo, clock),
    actualizarNumeroFactura: new ActualizarNumeroFactura(repo),
    prepararSubidaFacturas: new PrepararSubidaFacturas(repo, makeFileStorage()),
    subirFacturaFoto: new SubirFacturaFoto(repo, makeFileStorage()),
    eliminarFacturaFoto: new EliminarFacturaFoto(repo, makeFileStorage()),
  };
}

/** Fábrica del puerto de consulta de cobros para otros slices. */
export function makeCobrosQuery(): CobrosQuery {
  const repo = new PrismaCobroRepository();
  registrarSuscripciones(repo);

  return {
    obtenerTotales: (rango) => new PrismaCajaQuery().obtenerTotales(rango),
    async obtenerPorOrden(ordenId: string) {
      const cobro = await repo.buscarPorOrdenId(ordenId);
      return cobro ? aMovimientoCajaDto(cobro.toDto()) : null;
    },
  };
}

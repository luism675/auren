import { makeServiciosQuery } from "@/modules/catalog";
import { makeClientesQuery } from "@/modules/customers";
import { makeUsuariosQuery } from "@/modules/identity";
import { SystemClock } from "@/shared/application/clock";
import { UuidGenerator } from "@/shared/application/id-generator";
import { getEventBus } from "@/shared/infrastructure/events/in-memory-event-bus";
import { PrismaTransactionRunner } from "@/shared/infrastructure/prisma/prisma-transaction-runner";
import { makeFileStorage } from "@/shared/infrastructure/storage/file-storage-factory";
import { CancelarOrden } from "./application/cancel-order";
import { CrearOrden } from "./application/create-order";
import { VerificarAccesoEvidencia } from "./application/check-evidence-access";
import {
  CrearOrdenDesdePortalUseCase,
  type CrearOrdenDesdePortal,
} from "./application/create-portal-order";
import { EliminarEvidencia } from "./application/delete-evidence";
import { FinalizarOrden, type OrdenFinalizadaEvent } from "./application/finish-order";
import { ObtenerOrden } from "./application/get-order";
import { GenerarEstadisticasOrdenes } from "./application/get-order-stats";
import {
  hidratarOrden,
  type HidratacionOrdenDeps,
} from "./application/hydrate-order";
import { ListarOrdenesCalendario } from "./application/list-calendar-orders";
import { ListarEvidencias } from "./application/list-evidences";
import { ListarMisOrdenes } from "./application/list-my-orders";
import { ListarOrdenes } from "./application/list-orders";
import { ReprogramarOrden } from "./application/reschedule-order";
import { ProgramarOrden } from "./application/schedule-order";
import { IniciarOrden } from "./application/start-order";
import { ActualizarOrden } from "./application/update-order";
import { SubirEvidencia } from "./application/upload-evidence";
import type { EstadisticasOrdenes, OrdenListaDto } from "./contracts";
import { PrismaEvidenciaRepository } from "./infrastructure/prisma-evidence-repository";
import { PrismaOrdenLecturaRepository } from "./infrastructure/prisma-work-order-read-repository";
import { PrismaOrdenRepository } from "./infrastructure/prisma-work-order-repository";

export type { OrdenFinalizadaEvent };

/** Puerto de solo lectura para consultar órdenes desde otros slices. */
export interface OrdenesQuery {
  obtenerDetalle(id: string): Promise<OrdenListaDto | null>;
  /** Agenda del rango `[desde, hasta)` y agregados históricos calculados en la base de datos. */
  obtenerEstadisticas(rango: { desde: Date; hasta: Date }): Promise<EstadisticasOrdenes>;
}

function buildDeps(): HidratacionOrdenDeps {
  return {
    clientes: makeClientesQuery(),
    servicios: makeServiciosQuery(),
    usuarios: makeUsuariosQuery(),
  };
}

/** Fábrica principal de casos de uso del slice workorders. */
export function makeWorkorders() {
  const repo = new PrismaOrdenRepository();
  const lectura = new PrismaOrdenLecturaRepository();
  const evidenciasRepo = new PrismaEvidenciaRepository();
  const deps = buildDeps();
  const ids = new UuidGenerator();
  const clock = new SystemClock();
  const eventBus = getEventBus();
  const storage = makeFileStorage();

  return {
    listarOrdenes: new ListarOrdenes(lectura, clock),
    listarOrdenesCalendario: new ListarOrdenesCalendario(lectura, clock),
    listarMisOrdenes: new ListarMisOrdenes(lectura, clock),
    obtenerOrden: new ObtenerOrden(repo, deps),
    crearOrden: new CrearOrden(repo, deps, ids, clock),
    actualizarOrden: new ActualizarOrden(repo, deps),
    programarOrden: new ProgramarOrden(repo, deps),
    reprogramarOrden: new ReprogramarOrden(repo, deps),
    iniciarOrden: new IniciarOrden(repo, deps, clock),
    finalizarOrden: new FinalizarOrden(repo, deps, clock, eventBus, new PrismaTransactionRunner()),
    cancelarOrden: new CancelarOrden(repo, deps),
    subirEvidencia: new SubirEvidencia(repo, evidenciasRepo, deps.usuarios, storage, ids, clock),
    listarEvidencias: new ListarEvidencias(repo, evidenciasRepo, deps.usuarios),
    eliminarEvidencia: new EliminarEvidencia(repo, evidenciasRepo, storage),
  };
}

/** Fábrica del puerto de consulta de órdenes para otros slices. */
export function makeOrdenesQuery(): OrdenesQuery {
  const repo = new PrismaOrdenRepository();
  const lectura = new PrismaOrdenLecturaRepository();
  const estadisticas = new GenerarEstadisticasOrdenes(lectura);
  const baseDeps = buildDeps();

  return {
    async obtenerDetalle(id: string) {
      const orden = await repo.buscarPorId(id);
      return orden ? hidratarOrden(orden.toRecord(), baseDeps) : null;
    },
    obtenerEstadisticas: (rango) => estadisticas.ejecutar(rango),
  };
}

/** Fábrica de la comprobación de acceso a los archivos de evidencias. */
export function makeVerificarAccesoEvidencia(): VerificarAccesoEvidencia {
  return new VerificarAccesoEvidencia(new PrismaOrdenRepository(), new PrismaEvidenciaRepository());
}

/** Fábrica del puerto de comando para crear órdenes desde el portal del cliente. */
export function makeCrearOrdenDesdePortal(): CrearOrdenDesdePortal {
  const repo = new PrismaOrdenRepository();
  const deps = buildDeps();
  const ids = new UuidGenerator();
  const clock = new SystemClock();

  return new CrearOrdenDesdePortalUseCase(repo, deps, ids, clock);
}

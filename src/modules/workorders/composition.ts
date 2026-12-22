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
import {
  CrearOrdenDesdePortalUseCase,
  type CrearOrdenDesdePortal,
} from "./application/create-portal-order";
import { EliminarEvidencia } from "./application/delete-evidence";
import { FinalizarOrden, type OrdenFinalizadaEvent } from "./application/finish-order";
import { ObtenerOrden } from "./application/get-order";
import { hidratarOrden, type HidratacionOrdenDeps } from "./application/hydrate-order";
import { ListarEvidencias } from "./application/list-evidences";
import { ListarOrdenes } from "./application/list-orders";
import { ReprogramarOrden } from "./application/reschedule-order";
import { ProgramarOrden } from "./application/schedule-order";
import { IniciarOrden } from "./application/start-order";
import { ActualizarOrden } from "./application/update-order";
import { SubirEvidencia } from "./application/upload-evidence";
import type { OrdenListaDto } from "./contracts";
import { PrismaEvidenciaRepository } from "./infrastructure/prisma-evidence-repository";
import { PrismaOrdenRepository } from "./infrastructure/prisma-work-order-repository";

export type { OrdenFinalizadaEvent };

/** Puerto de solo lectura para consultar órdenes desde otros slices. */
export interface OrdenesQuery {
  obtenerDetalle(id: string): Promise<OrdenListaDto | null>;
  listarTodas(): Promise<OrdenListaDto[]>;
  listarPorCliente(clienteId: string): Promise<OrdenListaDto[]>;
  listarProximasVisitas(opts: { hasta: Date }): Promise<OrdenListaDto[]>;
}

function buildDeps(): HidratacionOrdenDeps {
  return {
    clientes: makeClientesQuery(),
    servicios: makeServiciosQuery(),
    usuarios: makeUsuariosQuery(),
  };
}

function memoizeById<T>(fn: (id: string) => Promise<T>): (id: string) => Promise<T> {
  const cache = new Map<string, Promise<T>>();
  return (id: string) => {
    const cached = cache.get(id);
    if (cached) return cached;
    const pending = fn(id);
    cache.set(id, pending);
    return pending;
  };
}

function buildCachedDeps(base: HidratacionOrdenDeps): HidratacionOrdenDeps {
  return {
    clientes: {
      ...base.clientes,
      obtenerSede: memoizeById((sedeId) => base.clientes.obtenerSede(sedeId)),
    },
    servicios: {
      ...base.servicios,
      obtener: memoizeById((servicioId) => base.servicios.obtener(servicioId)),
    },
    usuarios: {
      ...base.usuarios,
      obtenerNombre: memoizeById((tecnicoId) => base.usuarios.obtenerNombre(tecnicoId)),
    },
  };
}

/** Fábrica principal de casos de uso del slice workorders. */
export function makeWorkorders() {
  const repo = new PrismaOrdenRepository();
  const evidenciasRepo = new PrismaEvidenciaRepository();
  const deps = buildDeps();
  const ids = new UuidGenerator();
  const clock = new SystemClock();
  const eventBus = getEventBus();
  const storage = makeFileStorage();

  return {
    listarOrdenes: new ListarOrdenes(repo, deps, clock),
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
  const baseDeps = buildDeps();

  return {
    async obtenerDetalle(id: string) {
      const orden = await repo.buscarPorId(id);
      return orden ? hidratarOrden(orden.toRecord(), baseDeps) : null;
    },
    async listarTodas() {
      const todas = await repo.listarTodas();
      const deps = buildCachedDeps(baseDeps);
      return Promise.all(todas.map((o) => hidratarOrden(o.toRecord(), deps)));
    },
    async listarPorCliente(clienteId: string) {
      const todas = await repo.listarTodas();
      const delCliente = todas.filter((o) => o.clienteId === clienteId);
      const deps = buildCachedDeps(baseDeps);
      return Promise.all(delCliente.map((o) => hidratarOrden(o.toRecord(), deps)));
    },
    async listarProximasVisitas({ hasta }: { hasta: Date }) {
      const todas = await repo.listarTodas();
      const limite = hasta.getTime();
      const proximas = todas.filter((o) => {
        if (!o.proximaVisita || o.estado === "CANCELADA") return false;
        return new Date(o.proximaVisita).getTime() <= limite;
      });
      const deps = buildCachedDeps(baseDeps);
      return Promise.all(proximas.map((o) => hidratarOrden(o.toRecord(), deps)));
    },
  };
}

/** Fábrica del puerto de comando para crear órdenes desde el portal del cliente. */
export function makeCrearOrdenDesdePortal(): CrearOrdenDesdePortal {
  const repo = new PrismaOrdenRepository();
  const deps = buildDeps();
  const ids = new UuidGenerator();
  const clock = new SystemClock();

  return new CrearOrdenDesdePortalUseCase(repo, deps, ids, clock);
}

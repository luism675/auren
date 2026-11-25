import { makeServiciosQuery } from "@/modules/catalog";
import { makeClientesQuery } from "@/modules/customers";
import { makeUsuariosQuery } from "@/modules/identity";
import { SystemClock } from "@/shared/application/clock";
import type { DomainEvent } from "@/shared/application/event-bus";
import { UuidGenerator } from "@/shared/application/id-generator";
import { CrearOrden } from "./application/create-order";
import {
  CrearOrdenDesdePortalUseCase,
  type CrearOrdenDesdePortal,
} from "./application/create-portal-order";
import { hidratarOrden } from "./application/hydrate-order";
import { ListarOrdenes } from "./application/list-orders";
import type { OrdenListaDto } from "./contracts";
import { PrismaOrdenRepository } from "./infrastructure/prisma-work-order-repository";

export type OrdenFinalizadaEvent = DomainEvent<
  "OrdenFinalizada",
  {
    ordenId: string;
    ordenNumero: number;
    clienteId: string;
    valorCotizado: number | null;
    requiereCertificado: boolean;
  }
>;

/** Puerto de solo lectura para consultar órdenes desde otros slices. */
export interface OrdenesQuery {
  obtenerDetalle(id: string): Promise<OrdenListaDto | null>;
  listarPorCliente(clienteId: string): Promise<OrdenListaDto[]>;
  listarProximasVisitas(opts: { hasta: Date }): Promise<OrdenListaDto[]>;
}

function buildDeps() {
  return {
    clientes: makeClientesQuery(),
    servicios: makeServiciosQuery(),
    usuarios: makeUsuariosQuery(),
  };
}

/** Fábrica principal de casos de uso del slice workorders. */
export function makeWorkorders() {
  const repo = new PrismaOrdenRepository();
  const deps = buildDeps();
  const ids = new UuidGenerator();
  const clock = new SystemClock();

  return {
    listarOrdenes: new ListarOrdenes(repo, deps, clock),
    crearOrden: new CrearOrden(repo, deps, ids, clock),
  };
}

/** Fábrica del puerto de consulta de órdenes para otros slices. */
export function makeOrdenesQuery(): OrdenesQuery {
  const repo = new PrismaOrdenRepository();
  const deps = buildDeps();

  return {
    async obtenerDetalle(id: string) {
      const orden = await repo.buscarPorId(id);
      return orden ? hidratarOrden(orden.toRecord(), deps) : null;
    },
    async listarPorCliente(clienteId: string) {
      const todas = await repo.listarTodas();
      const delCliente = todas.filter((o) => o.clienteId === clienteId);
      return Promise.all(delCliente.map((o) => hidratarOrden(o.toRecord(), deps)));
    },
    async listarProximasVisitas({ hasta }: { hasta: Date }) {
      const todas = await repo.listarTodas();
      const limite = hasta.getTime();
      const proximas = todas.filter((o) => {
        if (!o.proximaVisita || o.estado === "CANCELADA") return false;
        return new Date(o.proximaVisita).getTime() <= limite;
      });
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

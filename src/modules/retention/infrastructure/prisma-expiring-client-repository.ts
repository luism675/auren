import { SystemClock, type Clock } from "@/shared/application/clock";
import { diferenciaDiasBogota } from "@/shared/domain/bogota-date";
import { prisma } from "@/shared/infrastructure/prisma/client";
import { Prisma } from "@/shared/infrastructure/prisma/generated/client";
import { ClientePorVencer } from "../domain/expiring-client";
import type {
  ClientePorVencerRepository,
  CriteriosBusquedaPorVencer,
} from "../domain/expiring-client-repository";
import type { PaginaDe, PaginaSolicitada } from "../domain/page";
import { consultarPagina, ordenarPorIds } from "./page-sql";
import {
  condicionBusqueda,
  enVentana,
  esPorVencer,
  NOMBRE_CLIENTE,
  ORDENES_CON_CLIENTE,
} from "./retention-sql";

function nombreCliente(cliente: { tipo: string; nombre: string; apellido: string | null }): string {
  if (cliente.tipo === "EMPRESA") return cliente.nombre.trim();
  return `${cliente.nombre} ${cliente.apellido ?? ""}`.trim();
}

/** Adaptador Prisma de solo lectura para órdenes próximas a vencerse o vencidas para refuerzo. */
export class PrismaClientePorVencerRepository implements ClientePorVencerRepository {
  constructor(private readonly clock: Clock = new SystemClock()) {}

  async listar(
    { q, ventana }: CriteriosBusquedaPorVencer,
    pagina: PaginaSolicitada,
  ): Promise<PaginaDe<ClientePorVencer>> {
    const ahora = this.clock.ahora();
    const busqueda = condicionBusqueda(q, {
      textos: [NOMBRE_CLIENTE, Prisma.sql`d.municipio`],
      numero: Prisma.sql`o.numero`,
      servicioId: Prisma.sql`o."servicioId"`,
      telefono: Prisma.sql`c.telefono`,
    });
    const { ids, total } = await consultarPagina(
      {
        id: Prisma.sql`o.id`,
        desde: Prisma.sql`${ORDENES_CON_CLIENTE} JOIN sedes d ON d.id = o."sedeId"`,
        donde: Prisma.sql`${esPorVencer(ahora)} AND ${enVentana(ventana, ahora)} ${busqueda}`,
        orden: Prisma.sql`o."proximaVisita" ASC, o.id ASC`,
      },
      pagina,
    );
    const filas = await prisma.ordenServicio.findMany({
      where: { id: { in: ids } },
      include: {
        cliente: {
          select: {
            publicId: true,
            tipo: true,
            nombre: true,
            apellido: true,
            telefono: true,
            aceptaContacto: true,
          },
        },
        sede: { select: { direccion: true, municipio: true } },
        servicio: { select: { nombre: true } },
      },
    });

    return {
      items: ordenarPorIds(filas, ids).flatMap((fila) => {
        if (!fila.proximaVisita) return [];
        const ultimaVisita = fila.finReal ?? fila.fechaProgramada ?? fila.createdAt;
        return [
          ClientePorVencer.restaurar({
            id: fila.publicId,
            ordenId: fila.publicId,
            ordenNumero: fila.numero,
            clienteId: fila.cliente.publicId,
            clienteNombre: nombreCliente(fila.cliente),
            clienteTelefono: fila.cliente.telefono,
            aceptaContacto: fila.cliente.aceptaContacto,
            sedeDireccion: fila.sede.direccion,
            municipio: fila.sede.municipio,
            servicioNombre: fila.servicio.nombre,
            ultimaVisita: ultimaVisita.toISOString(),
            proximaVisita: fila.proximaVisita.toISOString(),
            diasRestantes: diferenciaDiasBogota(fila.proximaVisita, ahora),
          }),
        ];
      }),
      total,
    };
  }
}

import { prisma } from "@/shared/infrastructure/prisma/client";
import { Prisma } from "@/shared/infrastructure/prisma/generated/client";
import type { Cobro } from "../domain/charge";
import type {
  CajaQuery,
  FiltrosMovimientos,
  ResumenMovimientos,
  TotalesMovimientos,
} from "../domain/cashflow-query";
import {
  donde,
  MOVIMIENTOS,
  ORDEN_CAJA,
  REPARTO_POR_METODO,
  SALDO_PENDIENTE,
} from "./charge-movements-sql";
import { desdeOrdenConCobro, INCLUDE_ORDEN } from "./prisma-charge-repository";

/** Las columnas de fecha guardan UTC sin zona. */
function enUtc(fecha: Date): Prisma.Sql {
  return Prisma.sql`(${fecha.toISOString()}::timestamptz AT TIME ZONE 'UTC')`;
}

/** Consultas de la caja en PostgreSQL: pagina y agrega en la BD. */
export class PrismaCajaQuery implements CajaQuery {
  async buscarPagina(
    filtros: FiltrosMovimientos,
    { skip, take }: { skip: number; take: number },
  ): Promise<{ items: Cobro[]; total: number }> {
    const where = donde(filtros);
    const pagina = await prisma.$queryRaw<Array<{ id: number; total: number }>>(Prisma.sql`
      SELECT m.orden_id AS id, COUNT(*) OVER ()::int AS total
      FROM ${MOVIMIENTOS} ${where}
      ORDER BY ${ORDEN_CAJA} LIMIT ${take} OFFSET ${skip}`);

    // Una página fuera de rango no trae filas, así que el total se cuenta aparte.
    const total =
      pagina[0]?.total ??
      (skip > 0
        ? (await prisma.$queryRaw<Array<{ total: number }>>(
            Prisma.sql`SELECT COUNT(*)::int AS total FROM ${MOVIMIENTOS} ${where}`,
          ))[0]!.total
        : 0);

    return { items: await this.cargar(pagina.map((fila) => fila.id)), total };
  }

  async obtenerResumen(): Promise<ResumenMovimientos> {
    const cobrado = Prisma.sql`m.estado_caja IN ('PAGADO', 'PARCIAL')`;
    const [filas, reparto] = await Promise.all([
      prisma.$queryRaw<Array<Omit<ResumenMovimientos, "porMetodo">>>(Prisma.sql`
        SELECT
          COALESCE(SUM(m.valor_pagado) FILTER (WHERE ${cobrado}), 0)::float8 AS "enCaja",
          COUNT(*) FILTER (WHERE m.estado_caja = 'PAGADO')::int AS "enCajaCount",
          COUNT(*) FILTER (WHERE m.estado_caja = 'PARCIAL')::int AS "parciales",
          COALESCE(SUM(${SALDO_PENDIENTE}) FILTER (WHERE m.estado_caja IN ('PENDIENTE', 'PARCIAL')), 0)::float8 AS "porCobrar",
          COUNT(*) FILTER (WHERE m.estado_caja = 'PENDIENTE')::int AS "porCobrarCount",
          COALESCE(SUM(m.valor) FILTER (WHERE m.estado_caja = 'COTIZADO'), 0)::float8 AS "soloCotizado",
          COUNT(*) FILTER (WHERE m.estado_caja = 'COTIZADO')::int AS "soloCotizadoCount"
        FROM ${MOVIMIENTOS}`),
      prisma.$queryRaw<Array<{ reparto: ResumenMovimientos["porMetodo"] }>>(REPARTO_POR_METODO),
    ]);
    return { ...filas[0]!, porMetodo: reparto[0]!.reparto };
  }

  async obtenerTotales({ desde, hasta }: { desde: Date; hasta: Date }): Promise<TotalesMovimientos> {
    const filas = await prisma.$queryRaw<TotalesMovimientos[]>(Prisma.sql`
      SELECT
        COALESCE(SUM(m.valor_pagado), 0)::float8 AS "cobrado",
        COALESCE(SUM(m.valor_pagado) FILTER (
          WHERE m.pagado_en >= ${enUtc(desde)} AND m.pagado_en < ${enUtc(hasta)}
        ), 0)::float8 AS "cobradoEnRango",
        COALESCE(SUM(${SALDO_PENDIENTE}) FILTER (WHERE m.estado_caja IN ('PENDIENTE', 'PARCIAL')), 0)::float8 AS "porCobrar",
        COUNT(*) FILTER (WHERE m.estado_caja IN ('PENDIENTE', 'PARCIAL'))::int AS "porCobrarCantidad"
      FROM ${MOVIMIENTOS}`);
    return filas[0]!;
  }

  /** Carga los movimientos por id de orden y respeta el orden recibido. */
  private async cargar(ids: number[]): Promise<Cobro[]> {
    if (ids.length === 0) return [];
    const ordenes = await prisma.ordenServicio.findMany({
      where: { id: { in: ids } },
      include: INCLUDE_ORDEN,
    });
    const porId = new Map(ordenes.map((orden) => [orden.id, orden]));
    return ids.flatMap((id) => {
      const orden = porId.get(id);
      const cobro = orden ? desdeOrdenConCobro(orden) : null;
      return cobro ? [cobro] : [];
    });
  }
}

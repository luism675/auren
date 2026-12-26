import { prisma } from "@/shared/infrastructure/prisma/client";
import { Prisma } from "@/shared/infrastructure/prisma/generated/client";
import type { EstadoOrdenDominio } from "../domain/order-status";
import type {
  AgregadosOrdenes,
  CriteriosOrdenes,
  OrdenConRelaciones,
  OrdenLecturaRepository,
  RangoFechas,
  ResumenOrdenes,
} from "../domain/work-order-read-repository";
import { aOrdenRecord, type FilaOrdenPrisma } from "./prisma-work-order-mapper";
import { condicionesOrdenes, dentroDe, NETO, tecnicoEs } from "./work-order-sql";

type Dinero = { toNumber(): number };

type FilaLectura = Omit<
  FilaOrdenPrisma,
  "cliente" | "sede" | "servicio" | "tecnico" | "ordenOrigen"
> & {
  clienteId: string;
  sedeId: string;
  servicioId: string;
  tecnicoId: string | null;
  ordenOrigenId: string | null;
  clienteTipo: string;
  clienteNombre: string;
  clienteApellido: string | null;
  clienteTelefono: string;
  sedeNombre: string | null;
  sedeDireccion: string;
  sedeMunicipio: string;
  sedeLinkMaps: string | null;
  servicioNombre: string;
  tecnicoNombre: string | null;
};

function aOrdenConRelaciones(fila: FilaLectura): OrdenConRelaciones {
  return {
    orden: aOrdenRecord({
      ...fila,
      cliente: { publicId: fila.clienteId },
      sede: { publicId: fila.sedeId },
      servicio: { publicId: fila.servicioId },
      tecnico: fila.tecnicoId ? { publicId: fila.tecnicoId } : null,
      ordenOrigen: fila.ordenOrigenId ? { publicId: fila.ordenOrigenId } : null,
    }),
    cliente: {
      nombre:
        fila.clienteTipo === "PERSONA"
          ? `${fila.clienteNombre} ${fila.clienteApellido ?? ""}`.trim()
          : fila.clienteNombre,
      telefono: fila.clienteTelefono,
    },
    sede: {
      nombre: fila.sedeNombre,
      direccion: fila.sedeDireccion,
      municipio: fila.sedeMunicipio,
      linkMaps: fila.sedeLinkMaps,
    },
    servicioNombre: fila.servicioNombre,
    tecnicoNombre: fila.tecnicoNombre,
  };
}

/** Lecturas de órdenes en PostgreSQL: filtra, cuenta y agrega en la base, con las relaciones en una consulta. */
export class PrismaOrdenLecturaRepository implements OrdenLecturaRepository {
  async listarPagina(criterios: CriteriosOrdenes, ventana: { skip: number; take: number }) {
    // Conteo e ids salen de la misma búsqueda: el texto se evalúa una vez y ambos coinciden.
    const [fila] = await prisma.$queryRaw<{ total: number; ids: number[] }[]>`
      WITH coincidencias AS MATERIALIZED (
        SELECT o.id, o.numero FROM ordenes_servicio o WHERE ${condicionesOrdenes(criterios)}
      )
      SELECT
        (SELECT count(*)::int FROM coincidencias) AS total,
        ARRAY(
          SELECT id FROM coincidencias
          ORDER BY numero DESC, id DESC
          LIMIT ${ventana.take} OFFSET ${ventana.skip}
        ) AS ids`;
    const { total, ids } = fila!;
    const ordenes = ids.length > 0 ? await this.leer(Prisma.sql`o.id = ANY(${ids}::int[])`) : [];
    return { ordenes, total };
  }

  async listarCompleto(criterios: CriteriosOrdenes) {
    return this.leer(condicionesOrdenes(criterios));
  }

  async contar(criterios: CriteriosOrdenes): Promise<number> {
    const [fila] = await prisma.$queryRaw<{ total: number }[]>`
      SELECT count(*)::int AS total
      FROM ordenes_servicio o
      WHERE ${condicionesOrdenes(criterios)}`;
    return fila?.total ?? 0;
  }

  async resumir(visiblePara: string | undefined, hoy: RangoFechas): Promise<ResumenOrdenes> {
    const [fila] = await prisma.$queryRaw<
      (Omit<ResumenOrdenes, "valorCotizadoTotal"> & { valorCotizadoTotal: Dinero })[]
    >`
      SELECT
        count(*) FILTER (WHERE ${dentroDe(hoy)} AND o.estado <> 'CANCELADA')::int AS "hoy",
        count(*) FILTER (WHERE o.estado = 'POR_CONFIRMAR')::int AS "porConfirmar",
        count(*) FILTER (WHERE o.estado = 'POR_CONFIRMAR' AND o.solicitada_por_cliente)::int AS "solicitudesClientes",
        count(*) FILTER (WHERE o.estado = 'CONFIRMADA')::int AS "confirmadas",
        count(*) FILTER (WHERE o.estado = 'EN_EJECUCION')::int AS "enEjecucion",
        coalesce(sum(${NETO}) FILTER (
          WHERE o.estado <> 'CANCELADA' AND o."valorCotizado" IS NOT NULL
        ), 0) AS "valorCotizadoTotal"
      FROM ordenes_servicio o
      WHERE o."deletedAt" IS NULL
        ${visiblePara === undefined ? Prisma.empty : Prisma.sql`AND ${tecnicoEs(visiblePara)}`}`;
    return { ...fila!, valorCotizadoTotal: fila!.valorCotizadoTotal.toNumber() };
  }

  async agregar(): Promise<AgregadosOrdenes> {
    const [porEstado, totales, porServicio] = await Promise.all([
      prisma.$queryRaw<{ estado: EstadoOrdenDominio; cantidad: number; valor: Dinero }[]>`
        SELECT o.estado, count(*)::int AS cantidad,
          coalesce(sum(${NETO}) FILTER (WHERE o."valorCotizado" IS NOT NULL), 0) AS valor
        FROM ordenes_servicio o
        WHERE o."deletedAt" IS NULL
        GROUP BY o.estado`,
      prisma.$queryRaw<
        {
          clientesAtendidos: number;
          ticketSuma: Dinero;
          ticketCantidad: number;
          activasSinTecnico: number;
        }[]
      >`
        SELECT
          count(DISTINCT o."clienteId") FILTER (WHERE o.estado = 'COMPLETADA')::int AS "clientesAtendidos",
          coalesce(sum(${NETO}) FILTER (WHERE o.estado <> 'CANCELADA'), 0) AS "ticketSuma",
          count(*) FILTER (WHERE o.estado <> 'CANCELADA' AND ${NETO} > 0)::int AS "ticketCantidad",
          count(*) FILTER (
            WHERE o."tecnicoId" IS NULL
              AND o.estado IN ('POR_CONFIRMAR', 'CONFIRMADA', 'REPROGRAMADA')
          )::int AS "activasSinTecnico"
        FROM ordenes_servicio o
        WHERE o."deletedAt" IS NULL`,
      prisma.$queryRaw<{ servicioId: string; nombre: string; ordenes: number; valor: Dinero }[]>`
        SELECT sv.public_id::text AS "servicioId", sv.nombre, count(*)::int AS ordenes,
          sum(${NETO}) AS valor
        FROM ordenes_servicio o
        JOIN servicios sv ON sv.id = o."servicioId"
        WHERE o."deletedAt" IS NULL AND o.estado <> 'CANCELADA'
        GROUP BY sv.id
        ORDER BY valor DESC, max(o.numero) DESC
        LIMIT 5`,
    ]);
    const total = totales[0]!;

    return {
      porEstado: porEstado.map((fila) => ({ ...fila, valor: fila.valor.toNumber() })),
      clientesAtendidos: total.clientesAtendidos,
      ticket: { suma: total.ticketSuma.toNumber(), cantidad: total.ticketCantidad },
      porServicio: porServicio.map((fila) => ({ ...fila, valor: fila.valor.toNumber() })),
      activasSinTecnico: total.activasSinTecnico,
    };
  }

  private async leer(condicion: Prisma.Sql): Promise<OrdenConRelaciones[]> {
    const filas = await prisma.$queryRaw<FilaLectura[]>`
      SELECT o.public_id::text AS "publicId", o.numero, o.estado, o."fechaProgramada",
        o."inicioReal", o."finReal", o.inicio_lat AS "inicioLat", o.inicio_lng AS "inicioLng",
        o.inicio_precision_m AS "inicioPrecisionM", o.fin_lat AS "finLat", o.fin_lng AS "finLng",
        o.fin_precision_m AS "finPrecisionM", o."valorCotizado", o."descuentoValor",
        o."cuponCodigo", o."metodoPagoAcordado", o."estadoPago", o."valorPagado",
        o.observaciones, o."observacionFinal", o.nota_pago AS "notaPago", o."proximaVisita",
        o."createdAt", o.solicitada_por_cliente AS "solicitadaPorCliente",
        c.public_id::text AS "clienteId",
        s.public_id::text AS "sedeId", s.nombre AS "sedeNombre", s.direccion AS "sedeDireccion",
        s.municipio AS "sedeMunicipio", s."linkMaps" AS "sedeLinkMaps",
        cs.tipo AS "clienteTipo", cs.nombre AS "clienteNombre", cs.apellido AS "clienteApellido",
        cs.telefono AS "clienteTelefono",
        sv.public_id::text AS "servicioId", sv.nombre AS "servicioNombre",
        t.public_id::text AS "tecnicoId",
        CASE WHEN t."deletedAt" IS NULL THEN t.nombre || ' ' || t.apellido END AS "tecnicoNombre",
        origen.public_id::text AS "ordenOrigenId"
      FROM ordenes_servicio o
      JOIN clientes c ON c.id = o."clienteId"
      JOIN sedes s ON s.id = o."sedeId"
      JOIN clientes cs ON cs.id = s."clienteId"
      JOIN servicios sv ON sv.id = o."servicioId"
      LEFT JOIN usuarios t ON t.id = o."tecnicoId"
      LEFT JOIN ordenes_servicio origen ON origen.id = o."ordenOrigenId"
      WHERE ${condicion}
      ORDER BY o.numero DESC, o.id DESC`;
    return filas.map(aOrdenConRelaciones);
  }
}

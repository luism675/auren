import { normalizarBusqueda } from "@/shared/domain/search-text";
import { Prisma } from "@/shared/infrastructure/prisma/generated/client";
import { contieneTexto } from "@/shared/infrastructure/prisma/search-sql";
import type { MetodoPagoDominio } from "../domain/charge";
import type { FiltrosMovimientos } from "../domain/cashflow-query";

/**
 * Movimientos de caja como subconsulta `m`. Es el equivalente en SQL de `desdeOrdenConCobro`:
 * si cambia una regla de derivación, hay que cambiarla en los dos lugares.
 */
export const MOVIMIENTOS = Prisma.sql`(
  SELECT
    o.id AS orden_id,
    o.numero,
    o."clienteId" AS cliente_id,
    o."servicioId" AS servicio_id,
    c.id AS cobro_id,
    c.referencia,
    c."numeroFactura" AS numero_factura,
    CASE
      WHEN c.id IS NOT NULL THEN c.estado::text
      WHEN o."estadoPago" IN ('PAGADO', 'PARCIAL') THEN o."estadoPago"::text
      WHEN o.estado = 'COMPLETADA' THEN 'PENDIENTE'
      ELSE 'COTIZADO'
    END AS estado_caja,
    CASE WHEN c.id IS NOT NULL THEN c.metodo ELSE o."metodoPagoAcordado" END AS metodo,
    CASE WHEN c.id IS NOT NULL THEN c.valor ELSE o."valorCotizado" - o."descuentoValor" END AS valor,
    CASE
      WHEN c.id IS NOT NULL THEN c."valorPagado"
      WHEN o."estadoPago" IN ('PAGADO', 'PARCIAL')
        THEN LEAST(o."valorCotizado" - o."descuentoValor", o."valorPagado")
      ELSE 0
    END AS valor_pagado,
    CASE
      WHEN c.id IS NOT NULL THEN c."pagadoEn"
      WHEN o."estadoPago" IN ('PAGADO', 'PARCIAL') THEN o."createdAt"
    END AS pagado_en
  FROM ordenes_servicio o
  LEFT JOIN cobros c ON c."ordenId" = o.id
  WHERE o."deletedAt" IS NULL
    AND o.estado <> 'CANCELADA'
    AND (c.id IS NOT NULL OR o."valorCotizado" - o."descuentoValor" > 0)
) m`;

export const SALDO_PENDIENTE = Prisma.sql`GREATEST(0, m.valor - m.valor_pagado)`;

export const ORDEN_CAJA = Prisma.sql`
  CASE m.estado_caja WHEN 'PENDIENTE' THEN 0 WHEN 'PARCIAL' THEN 1 WHEN 'PAGADO' THEN 2 ELSE 3 END,
  m.numero DESC`;

/**
 * La columna contiene el texto, sin tildes ni mayúsculas. Quitar tildes es lo costoso, así que las
 * columnas solo ASCII se comparan directo. Junta los espacios dobles, igual que el texto buscado.
 */
function contiene(columna: Prisma.Sql, texto: string): Prisma.Sql {
  const compacta = Prisma.sql`CASE WHEN strpos(${columna}, '  ') > 0
    THEN regexp_replace(${columna}, '\\s+', ' ', 'g') ELSE ${columna} END`;
  return Prisma.sql`(${columna} IS NOT NULL AND CASE
    WHEN octet_length(${columna}) = char_length(${columna})
      THEN strpos(lower(${compacta}), ${normalizarBusqueda(texto)}) > 0
    ELSE ${contieneTexto(compacta, texto)}
  END)`;
}

const NOMBRE_CLIENTE = Prisma.sql`
  (CASE WHEN cl.tipo = 'PERSONA' THEN concat_ws(' ', cl.nombre, cl.apellido) ELSE cl.nombre END)`;

function condicionTexto(texto: string): Prisma.Sql {
  const condiciones = [
    contiene(Prisma.sql`m.numero_factura`, texto),
    contiene(Prisma.sql`m.referencia`, texto),
    Prisma.sql`m.cliente_id IN (
      SELECT cl.id FROM clientes cl WHERE ${contiene(NOMBRE_CLIENTE, texto)})`,
    Prisma.sql`m.servicio_id IN (
      SELECT s.id FROM servicios s WHERE ${contiene(Prisma.sql`s.nombre`, texto)})`,
    Prisma.sql`m.cobro_id IN (
      SELECT a."cobroId" FROM abonos_cobro a WHERE ${contiene(Prisma.sql`a.referencia`, texto)})`,
  ];
  const limpio = texto.trim();
  if (/^#?\d*$/.test(limpio)) {
    condiciones.push(Prisma.sql`strpos('#' || m.numero, ${limpio}) > 0`);
  }
  return Prisma.sql`(${Prisma.join(condiciones, " OR ")})`;
}

/** Cláusula WHERE de los filtros de la caja sobre `MOVIMIENTOS`. */
export function donde({ texto, estadoCaja, metodo }: FiltrosMovimientos): Prisma.Sql {
  const condiciones: Prisma.Sql[] = [];
  if (estadoCaja) condiciones.push(Prisma.sql`m.estado_caja = ${estadoCaja}`);
  if (metodo) {
    condiciones.push(Prisma.sql`(
      m.metodo::text = ${metodo}
      OR EXISTS (
        SELECT 1 FROM abonos_cobro a WHERE a."cobroId" = m.cobro_id AND a.metodo::text = ${metodo}
      )
    )`);
  }
  if (texto?.trim()) condiciones.push(condicionTexto(texto));
  return condiciones.length > 0
    ? Prisma.sql`WHERE ${Prisma.join(condiciones, " AND ")}`
    : Prisma.empty;
}

const METODOS: readonly MetodoPagoDominio[] = ["EFECTIVO", "TRANSFERENCIA", "TARJETA", "OTRO"];

/** Una columna por método; los nombres salen de `METODOS`, nunca de la petición. */
const porMetodo = (expresion: (metodo: MetodoPagoDominio, columna: Prisma.Sql) => Prisma.Sql) =>
  Prisma.join(METODOS.map((metodo) => expresion(metodo, Prisma.raw(`"${metodo}"`))));

/**
 * Reparto de lo cobrado por método, en una fila: cada abono va a su método, lo no cubierto por
 * abonos va al método del cobro, y lo que no tiene método va a OTRO. `cantidad` cuenta
 * movimientos: varios aportes del mismo cobro al mismo método cuentan una vez.
 */
export const REPARTO_POR_METODO = Prisma.sql`
  WITH abonado AS MATERIALIZED (
    SELECT "cobroId" AS cobro_id, SUM(monto) AS suma, ${porMetodo(
      (metodo, columna) =>
        Prisma.sql`SUM(monto) FILTER (WHERE metodo = ${metodo}::"MetodoPago") AS ${columna}`,
    )}
    FROM abonos_cobro GROUP BY "cobroId"
  ),
  cobrados AS MATERIALIZED (
    SELECT
      ${porMetodo((_metodo, columna) => Prisma.sql`ab.${columna}`)},
      m.valor_pagado - COALESCE(ab.suma, 0) AS remanente,
      CASE
        WHEN m.valor_pagado > COALESCE(ab.suma, 0) OR (ab.suma IS NULL AND m.metodo IS NOT NULL)
          THEN COALESCE(m.metodo, 'OTRO')::text
      END AS metodo_remanente
    FROM ${MOVIMIENTOS}
    LEFT JOIN abonado ab ON ab.cobro_id = m.cobro_id
    WHERE m.estado_caja IN ('PAGADO', 'PARCIAL')
  )
  SELECT json_build_array(${porMetodo(
    (metodo, columna) => Prisma.sql`json_build_object(
      'metodo', ${metodo}::text,
      'total', (COALESCE(SUM(${columna}), 0)
        + COALESCE(SUM(remanente) FILTER (WHERE metodo_remanente = ${metodo}), 0))::float8,
      'cantidad', COUNT(*) FILTER (WHERE ${columna} IS NOT NULL OR metodo_remanente = ${metodo})
    )`,
  )}) AS reparto
  FROM cobrados`;

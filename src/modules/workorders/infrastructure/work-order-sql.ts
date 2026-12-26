import { normalizarBusqueda } from "@/shared/domain/search-text";
import { Prisma } from "@/shared/infrastructure/prisma/generated/client";
import { contieneTexto } from "@/shared/infrastructure/prisma/search-sql";
import type { CriteriosOrdenes, RangoFechas } from "../domain/work-order-read-repository";

const NUMERO_REGEX = /^#?\d*$/;
const UUID_REGEX = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i;

/** Valor neto de la orden `o`: cotizado menos descuento, mínimo cero. */
export const NETO = Prisma.sql`greatest(0, coalesce(o."valorCotizado", 0) - o."descuentoValor")`;

const CLIENTE_NOMBRE = Prisma.sql`
  CASE WHEN c.tipo = 'PERSONA'
    THEN btrim(c.nombre || ' ' || coalesce(c.apellido, ''))
    ELSE c.nombre END`;

/**
 * El texto se busca en sedes y servicios antes que en órdenes: cada nombre se normaliza
 * una sola vez aunque tenga muchas órdenes. El cliente es el dueño de la sede.
 */
function coincideTexto(texto: string): Prisma.Sql {
  const numero = normalizarBusqueda(texto);
  const porNumero = NUMERO_REGEX.test(numero)
    ? Prisma.sql`strpos('#' || o.numero, ${numero}) > 0`
    : Prisma.sql`FALSE`;

  return Prisma.sql`(
    ${porNumero}
    OR o."servicioId" IN (
      SELECT sv.id FROM servicios sv WHERE ${contieneTexto(Prisma.sql`sv.nombre`, texto)}
    )
    OR o."sedeId" IN (
      SELECT s.id FROM sedes s JOIN clientes c ON c.id = s."clienteId"
      WHERE ${contieneTexto(Prisma.sql`s.direccion`, texto)}
        OR ${contieneTexto(Prisma.sql`s.municipio`, texto)}
        OR ${contieneTexto(CLIENTE_NOMBRE, texto)}
    )
  )`;
}

/** Las columnas son `timestamp` en UTC: se compara sin depender de la zona horaria de la sesión. */
function instante(fecha: Date): Prisma.Sql {
  return Prisma.sql`${fecha.toISOString()}::timestamp`;
}

/** La fecha programada de `o` cae dentro del rango. */
export function dentroDe({ desde, hasta }: RangoFechas): Prisma.Sql {
  return Prisma.sql`(o."fechaProgramada" >= ${instante(desde)} AND o."fechaProgramada" < ${instante(hasta)})`;
}

/** La orden `o` está asignada al técnico con ese identificador público. */
export function tecnicoEs(id: string): Prisma.Sql {
  if (!UUID_REGEX.test(id)) return Prisma.sql`FALSE`;
  return Prisma.sql`o."tecnicoId" = (SELECT u.id FROM usuarios u WHERE u.public_id = ${id}::uuid)`;
}

/** Condición `WHERE` para los criterios sobre la orden `o`. */
export function condicionesOrdenes(criterios: CriteriosOrdenes): Prisma.Sql {
  const { visiblePara, texto, estado, tecnicoId, rangos = [], sinProgramar } = criterios;
  const partes = [Prisma.sql`o."deletedAt" IS NULL`, ...rangos.map(dentroDe)];

  if (visiblePara !== undefined) partes.push(tecnicoEs(visiblePara));
  if (estado) partes.push(Prisma.sql`o.estado = ${estado}::"EstadoOrden"`);
  if (tecnicoId === null) partes.push(Prisma.sql`o."tecnicoId" IS NULL`);
  else if (tecnicoId !== undefined) partes.push(tecnicoEs(tecnicoId));
  if (sinProgramar) partes.push(Prisma.sql`o."fechaProgramada" IS NULL`);
  if (criterios.solicitadasPorCliente) partes.push(Prisma.sql`o.solicitada_por_cliente`);
  if (texto) partes.push(coincideTexto(texto));

  return Prisma.join(partes, " AND ");
}

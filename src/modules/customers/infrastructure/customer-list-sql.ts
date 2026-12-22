import { normalizarBusqueda } from "@/shared/domain/search-text";
import { Prisma } from "@/shared/infrastructure/prisma/generated/client";
import { columnaNormalizada, patronSinTildes } from "@/shared/infrastructure/prisma/search-sql";
import type { CriterioClientes } from "../domain/customer-repository";

const TELEFONO_DIGITOS = Prisma.sql`regexp_replace(c."telefono", '[^0-9]', '', 'g')`;

function condicionUbicacion(municipio: string, barrio: string): Prisma.Sql {
  const igual = (columna: Prisma.Sql, valor: string) =>
    Prisma.sql`${columna} ~ ${`^ *${patronSinTildes(valor)} *$`}`;
  const partes: Prisma.Sql[] = [];
  if (municipio) partes.push(igual(Prisma.sql`s."municipio"`, municipio));
  if (barrio) partes.push(igual(Prisma.sql`s."barrio"`, barrio));
  return Prisma.sql`c."id" IN (
    SELECT s."clienteId" FROM "sedes" s WHERE ${Prisma.join(partes, " AND ")})`;
}

/**
 * Los campos se unen con saltos de línea para compararlos una sola vez por fila; el texto buscado
 * nunca contiene saltos, así que no puede coincidir entre dos campos.
 */
const TEXTO_CLIENTE = Prisma.sql`concat_ws(chr(10),
  c."nombre" || ' ' || coalesce(c."apellido", ''), c."razonSocial", c."documento", c."correo")`;
const TEXTO_SEDE = Prisma.sql`concat_ws(chr(10), s."direccion", s."municipio", s."barrio")`;

function condicionTexto(texto: string): Prisma.Sql {
  const patron = patronSinTildes(texto);
  const opciones = [
    Prisma.sql`${TEXTO_CLIENTE} ~ ${patron}`,
    Prisma.sql`c."id" IN (
      SELECT s."clienteId" FROM "sedes" s WHERE ${TEXTO_SEDE} ~ ${patron})`,
  ];
  const digitos = texto.replace(/\D/g, "");
  if (digitos) opciones.unshift(Prisma.sql`strpos(${TELEFONO_DIGITOS}, ${digitos}) > 0`);
  return Prisma.sql`(${Prisma.join(opciones, " OR ")})`;
}

function condicionClientes(criterio: CriterioClientes): Prisma.Sql {
  const texto = normalizarBusqueda(criterio.texto);
  const municipio = normalizarBusqueda(criterio.municipio);
  const barrio = normalizarBusqueda(criterio.barrio);

  const partes = [Prisma.sql`c."deletedAt" IS NULL`];
  if (criterio.tipo) partes.push(Prisma.sql`c."tipo"::text = ${criterio.tipo}`);
  if (criterio.soloConsentimiento) partes.push(Prisma.sql`c."aceptaContacto"`);
  if (municipio || barrio) partes.push(condicionUbicacion(municipio, barrio));
  if (texto) partes.push(condicionTexto(texto));
  return Prisma.join(partes, " AND ");
}

/** Ids de la página y, en cada fila, el total filtrado: así se recorre la tabla una sola vez. */
export function sqlIdsDePagina(
  criterio: CriterioClientes,
  rango: { skip: number; take: number },
): Prisma.Sql {
  return Prisma.sql`
    SELECT c."id", (count(*) OVER ())::int AS "total" FROM "clientes" c
    WHERE ${condicionClientes(criterio)}
    ORDER BY c."createdAt" DESC, c."id" DESC
    LIMIT ${rango.take} OFFSET ${rango.skip}`;
}

/** Total filtrado cuando la página pedida quedó vacía. */
export function sqlTotal(criterio: CriterioClientes): Prisma.Sql {
  return Prisma.sql`
    SELECT count(*)::int AS "total" FROM "clientes" c WHERE ${condicionClientes(criterio)}`;
}

export const SQL_RESUMEN = Prisma.sql`
  SELECT
    count(*)::int AS "total",
    (count(*) FILTER (WHERE "tipo" = 'PERSONA'))::int AS "personas",
    (count(*) FILTER (WHERE "tipo" = 'EMPRESA'))::int AS "empresas",
    (count(*) FILTER (WHERE "aceptaContacto"))::int AS "conConsentimiento"
  FROM "clientes" WHERE "deletedAt" IS NULL`;

/** El nombre visible de cada grupo es el de la sede del cliente más reciente. */
const PRIMERO = Prisma.sql`ORDER BY u."createdAt" DESC, u."clienteId" DESC, u."sedeId"`;

/** Clave de agrupación, igual a `normalizarBusqueda`. */
function claveSql(columna: Prisma.Sql): Prisma.Sql {
  return columnaNormalizada(
    Prisma.sql`btrim(regexp_replace(${columna}, '[[:space:]]+', ' ', 'g'))`,
  );
}

/** Las claves se calculan una vez por valor distinto, no por sede: normalizar es lo costoso. */
const UBICACIONES = Prisma.sql`
  SELECT c."id" AS "clienteId", c."createdAt", s."id" AS "sedeId", s."municipio",
    btrim(s."barrio") AS "barrio", k."claveMunicipio", k."claveBarrio"
  FROM "sedes" s
  JOIN "clientes" c ON c."id" = s."clienteId"
  JOIN (
    SELECT d."municipio", d."barrio",
      ${claveSql(Prisma.sql`d."municipio"`)} AS "claveMunicipio",
      ${claveSql(Prisma.sql`d."barrio"`)} AS "claveBarrio"
    FROM (SELECT DISTINCT "municipio", coalesce("barrio", '') AS "barrio" FROM "sedes") d
  ) k ON k."municipio" = s."municipio" AND k."barrio" = coalesce(s."barrio", '')
  WHERE c."deletedAt" IS NULL`;

export const SQL_MUNICIPIOS = Prisma.sql`
  SELECT (array_agg(u."municipio" ${PRIMERO}))[1] AS "nombre",
    count(DISTINCT u."clienteId")::int AS "clientes"
  FROM (${UBICACIONES}) u
  WHERE u."claveMunicipio" <> ''
  GROUP BY u."claveMunicipio"`;

export const SQL_BARRIOS = Prisma.sql`
  SELECT (array_agg(u."barrio" ${PRIMERO}))[1] AS "nombre",
    (array_agg(u."municipio" ${PRIMERO}))[1] AS "municipio",
    count(DISTINCT u."clienteId")::int AS "clientes"
  FROM (${UBICACIONES}) u
  WHERE u."claveMunicipio" <> '' AND u."claveBarrio" <> ''
  GROUP BY u."claveMunicipio", u."claveBarrio"`;

export function sqlExisteTelefono(digitos: string, excluirId: string | null): Prisma.Sql {
  const excluir = excluirId
    ? Prisma.sql`AND c."public_id" <> ${excluirId}::uuid`
    : Prisma.empty;
  return Prisma.sql`
    SELECT EXISTS (
      SELECT 1 FROM "clientes" c
      WHERE c."deletedAt" IS NULL AND ${TELEFONO_DIGITOS} = ${digitos} ${excluir}
    ) AS "existe"`;
}

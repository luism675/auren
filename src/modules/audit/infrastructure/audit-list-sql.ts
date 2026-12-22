import { INACTIVIDAD_MAX_MS } from "@/modules/identity";
import { normalizarBusqueda } from "@/shared/domain/search-text";
import { Prisma } from "@/shared/infrastructure/prisma/generated/client";
import { contieneTexto } from "@/shared/infrastructure/prisma/search-sql";
import type { CriteriosBusquedaSesiones } from "../domain/activity-session-repository";
import type { CriteriosBusquedaLogs } from "../domain/audit-log-repository";
import type { RangoDia, RangoFilas } from "../domain/audit-page";

/** Las columnas son `timestamp` en UTC sin zona. */
function instante(fecha: Date): Prisma.Sql {
  return Prisma.sql`${fecha.toISOString()}::timestamp`;
}

function buscarEn(q: string | undefined, columnas: Prisma.Sql[]): Prisma.Sql[] {
  if (!q || !normalizarBusqueda(q)) return [];
  return [
    Prisma.sql`(${Prisma.join(
      columnas.map((c) => contieneTexto(c, q)),
      " OR ",
    )})`,
  ];
}

function donde(condiciones: Prisma.Sql[]): Prisma.Sql {
  return condiciones.length > 0
    ? Prisma.sql`WHERE ${Prisma.join(condiciones, " AND ")}`
    : Prisma.empty;
}

// Las reglas de sesión activa, salida y duración también están en `prisma-audit-repository.ts`
// (mapeo de cada fila): si cambia una, cambia la otra.
function sesionActiva(ahora: Date): Prisma.Sql {
  const limite = new Date(ahora.getTime() - INACTIVIDAD_MAX_MS);
  return Prisma.sql`(NOT s."revocada" AND s."expiraEn" > ${instante(ahora)} AND s."ultimaActividadEn" >= ${instante(limite)})`;
}

function minutosSesion(ahora: Date): Prisma.Sql {
  const limite = new Date(ahora.getTime() - INACTIVIDAD_MAX_MS);
  const fin = Prisma.sql`CASE
    WHEN s."revocada" OR s."ultimaActividadEn" < ${instante(limite)} THEN coalesce(s."cerradaEn", s."ultimaActividadEn")
    WHEN s."expiraEn" <= ${instante(ahora)} THEN coalesce(s."cerradaEn", s."expiraEn")
    ELSE ${instante(ahora)} END`;
  return Prisma.sql`greatest(1, floor(extract(epoch FROM (${fin}) - s."createdAt") / 60 + 0.5))`;
}

const DISPOSITIVO = Prisma.sql`nullif(btrim(s."dispositivo"), '')`;
const RUTA = Prisma.sql`nullif(btrim(s."ultimaRuta"), '')`;
const COLUMNAS_SESION = [
  Prisma.sql`(u."nombre" || ' ' || u."apellido")`,
  Prisma.sql`u."email"`,
  Prisma.sql`coalesce(${DISPOSITIVO} || ' · ' || ${RUTA}, ${DISPOSITIVO}, 'Última ruta: ' || ${RUTA}, 'Navegador web')`,
  Prisma.sql`coalesce(nullif(btrim(s."ip"), ''), 'Sesión web')`,
];

function filtrosSesiones(filtros: CriteriosBusquedaSesiones, ahora: Date): Prisma.Sql {
  return donde([
    ...(filtros.usuarioId ? [Prisma.sql`u."public_id" = ${filtros.usuarioId}::uuid`] : []),
    ...(filtros.rol && filtros.rol !== "TODOS"
      ? [Prisma.sql`u."rol" = ${filtros.rol}::"Rol"`]
      : []),
    ...(filtros.soloActivas ? [sesionActiva(ahora)] : []),
    ...buscarEn(filtros.q, COLUMNAS_SESION),
  ]);
}

/** Fila con el total y un id de la página; si la página está vacía, llega una sola con `id` nulo. */
export interface FilaPagina {
  total: number;
  id: number | null;
}

/**
 * Con búsqueda de texto se filtra una sola vez y de ahí salen el total y la página.
 * Sin ella, `NOT MATERIALIZED` deja que la página use el índice en vez de copiar toda la tabla.
 */
function paginar(
  filtradas: Prisma.Sql,
  { skip, take }: RangoFilas,
  conBusqueda: boolean,
): Prisma.Sql {
  const modo = conBusqueda ? Prisma.sql`MATERIALIZED` : Prisma.sql`NOT MATERIALIZED`;
  return Prisma.sql`
    WITH f AS ${modo} (${filtradas}),
      p AS (SELECT id, fecha FROM f ORDER BY fecha DESC, id DESC LIMIT ${take} OFFSET ${skip})
    SELECT t.total, p.id
    FROM (SELECT count(*)::int AS total FROM f) t LEFT JOIN p ON true
    ORDER BY p.fecha DESC, p.id DESC`;
}

export function sqlPaginaLogs(filtros: CriteriosBusquedaLogs, rango: RangoFilas): Prisma.Sql {
  const condiciones = donde([
    ...(filtros.rol && filtros.rol !== "TODOS"
      ? [Prisma.sql`r."usuarioRol" = ${filtros.rol}::"Rol"`]
      : []),
    ...(filtros.accion && filtros.accion !== "TODOS"
      ? [Prisma.sql`r."accion" = ${filtros.accion}::"AccionAuditoria"`]
      : []),
    ...(filtros.modulo && filtros.modulo !== "TODOS"
      ? [Prisma.sql`r."modulo" = ${filtros.modulo}`]
      : []),
    ...buscarEn(filtros.q, [
      Prisma.sql`r."usuarioNombre"`,
      Prisma.sql`r."entidadEtiqueta"`,
      Prisma.sql`r."resumen"`,
      Prisma.sql`r."entidadTipo"`,
    ]),
  ]);
  return paginar(
    Prisma.sql`SELECT r."id" AS id, r."fechaEn" AS fecha FROM "registros_auditoria" r ${condiciones}`,
    rango,
    Boolean(filtros.q),
  );
}

export function sqlPaginaSesiones(
  filtros: CriteriosBusquedaSesiones,
  rango: RangoFilas,
  ahora: Date,
): Prisma.Sql {
  return paginar(
    Prisma.sql`SELECT s."id" AS id, s."createdAt" AS fecha
      FROM "sesiones_auth" s JOIN "usuarios" u ON u."id" = s."usuarioId"
      ${filtrosSesiones(filtros, ahora)}`,
    rango,
    Boolean(filtros.q),
  );
}

/** `id` es la última sesión del usuario. */
export interface FilaUsuario extends FilaPagina {
  sesiones: number;
  activas: number;
  minutos: number;
}

export function sqlPaginaUsuarios(
  filtros: CriteriosBusquedaSesiones,
  { skip, take }: RangoFilas,
  ahora: Date,
): Prisma.Sql {
  return Prisma.sql`
    WITH g AS MATERIALIZED (
      SELECT (array_agg(s."id" ORDER BY s."createdAt" DESC, s."id" DESC))[1] AS id,
        max(s."createdAt") AS fecha,
        count(*)::int AS sesiones,
        (count(*) FILTER (WHERE ${sesionActiva(ahora)}))::int AS activas,
        sum(${minutosSesion(ahora)})::float8 AS minutos
      FROM "sesiones_auth" s JOIN "usuarios" u ON u."id" = s."usuarioId"
      ${filtrosSesiones(filtros, ahora)}
      GROUP BY s."usuarioId"
    ), p AS (SELECT * FROM g ORDER BY fecha DESC, id DESC LIMIT ${take} OFFSET ${skip})
    SELECT t.total, p.id, p.sesiones, p.activas, p.minutos
    FROM (SELECT count(*)::int AS total FROM g) t LEFT JOIN p ON true
    ORDER BY p.fecha DESC, p.id DESC`;
}

/** Eventos del usuario desde el inicio de cada sesión hasta su siguiente inicio (o su vencimiento). */
export function sqlAccionesPorSesion(ids: number[], ahora: Date): Prisma.Sql {
  return Prisma.sql`
    SELECT s."id" AS id, (
      SELECT count(*)::int FROM "registros_auditoria" r
      WHERE r."usuarioId" = s."usuarioId" AND r."fechaEn" >= s."createdAt" AND r."fechaEn" <= v.fin
    ) AS acciones
    FROM "sesiones_auth" s CROSS JOIN LATERAL (
      SELECT CASE WHEN ${sesionActiva(ahora)} THEN ${instante(ahora)} ELSE coalesce((
        SELECT x."createdAt" FROM "sesiones_auth" x
        WHERE x."usuarioId" = s."usuarioId" AND x."createdAt" >= s."createdAt"
        ORDER BY x."createdAt" OFFSET 1 LIMIT 1
      ), s."expiraEn") END AS fin
    ) v
    WHERE s."id" IN (${Prisma.join(ids)})`;
}

export function sqlResumenSesiones(dia: RangoDia, ahora: Date): Prisma.Sql {
  return Prisma.sql`
    SELECT count(*)::int AS total,
      (count(DISTINCT s."usuarioId") FILTER (WHERE ${sesionActiva(ahora)}))::int AS "usuariosActivos",
      (count(*) FILTER (WHERE s."createdAt" >= ${instante(dia.desde)} AND s."createdAt" < ${instante(dia.hasta)}))::int AS "iniciadasDia",
      coalesce(sum(${minutosSesion(ahora)}), 0)::float8 AS "minutosTotales"
    FROM "sesiones_auth" s`;
}

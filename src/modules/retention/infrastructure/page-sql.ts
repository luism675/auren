import { aRango } from "@/shared/application/pagination";
import { prisma } from "@/shared/infrastructure/prisma/client";
import { Prisma } from "@/shared/infrastructure/prisma/generated/client";
import type { PaginaSolicitada } from "../domain/page";

export interface ConsultaPaginada {
  id: Prisma.Sql;
  desde: Prisma.Sql;
  donde: Prisma.Sql;
  orden: Prisma.Sql;
}

/** Ids de la página, en orden, y total. Filtra una sola vez: buscar texto es lo más costoso. */
export async function consultarPagina(
  { id, desde, donde, orden }: ConsultaPaginada,
  pagina: PaginaSolicitada,
): Promise<{ ids: number[]; total: number }> {
  const { skip, take } = aRango(pagina);
  const [fila] = await prisma.$queryRaw<{ ids: number[]; total: number }[]>(Prisma.sql`
    WITH filtradas AS MATERIALIZED (
      SELECT ${id} AS id, row_number() OVER (ORDER BY ${orden}) AS posicion
      FROM ${desde}
      WHERE ${donde}
    )
    SELECT (SELECT count(*)::int FROM filtradas) AS total,
      ARRAY(SELECT id FROM filtradas ORDER BY posicion LIMIT ${take} OFFSET ${skip}) AS ids`);
  return { ids: fila?.ids ?? [], total: fila?.total ?? 0 };
}

/** Devuelve las filas en el orden de los ids; `findMany` con `in` no lo garantiza. */
export function ordenarPorIds<T extends { id: number }>(filas: T[], ids: number[]): T[] {
  const porId = new Map(filas.map((fila) => [fila.id, fila]));
  return ids.flatMap((id) => porId.get(id) ?? []);
}

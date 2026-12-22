import { SystemClock, type Clock } from "@/shared/application/clock";
import { prisma } from "@/shared/infrastructure/prisma/client";
import { Prisma } from "@/shared/infrastructure/prisma/generated/client";
import {
  promedioPuntajes,
  type RetencionResumen,
  type RetencionResumenRepository,
} from "../domain/retention-summary";
import {
  enVentana,
  esPorVencer,
  ORDENES_CON_CLIENTE,
  VALORACION_INCONFORME,
} from "./retention-sql";

/** Adaptador Prisma que calcula los indicadores de retención con agregados en la base de datos. */
export class PrismaRetencionResumenRepository implements RetencionResumenRepository {
  constructor(private readonly clock: Clock = new SystemClock()) {}

  async obtener(): Promise<RetencionResumen> {
    const ahora = this.clock.ahora();
    const [[porVencer], [valoraciones], [referidos]] = await Promise.all([
      prisma.$queryRaw<{ total: number; vencidos: number }[]>(Prisma.sql`
        SELECT count(*)::int AS total,
          count(*) FILTER (WHERE ${enVentana("VENCIDOS", ahora)})::int AS vencidos
        FROM ${ORDENES_CON_CLIENTE}
        WHERE ${esPorVencer(ahora)}`),
      prisma.$queryRaw<{ sinAtender: number; suma: number; puntuadas: number }[]>(Prisma.sql`
        SELECT count(*) FILTER (WHERE v."atendidaEn" IS NULL AND ${VALORACION_INCONFORME})::int
            AS "sinAtender",
          coalesce(sum(v.puntaje), 0)::int AS suma,
          count(v.puntaje)::int AS puntuadas
        FROM valoraciones v
        JOIN ordenes_servicio o ON o.id = v."ordenId"
        WHERE o."deletedAt" IS NULL`),
      prisma.$queryRaw<{ activos: number; convertidos: number }[]>(Prisma.sql`
        SELECT count(*) FILTER (WHERE estado IN ('PENDIENTE', 'CONTACTADO'))::int AS activos,
          count(*) FILTER (WHERE estado = 'CONVERTIDO')::int AS convertidos
        FROM referidos`),
    ]);

    return {
      porVencerTotal: porVencer?.total ?? 0,
      vencidosCount: porVencer?.vencidos ?? 0,
      inconformesSinAtender: valoraciones?.sinAtender ?? 0,
      puntajePromedio: promedioPuntajes(valoraciones?.suma ?? 0, valoraciones?.puntuadas ?? 0),
      referidosActivos: referidos?.activos ?? 0,
      referidosConvertidos: referidos?.convertidos ?? 0,
    };
  }
}

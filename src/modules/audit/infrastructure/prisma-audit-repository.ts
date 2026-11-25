import { prisma } from "@/shared/infrastructure/prisma/client";
import { SesionActividad, type SesionActividadSnapshot } from "../domain/activity-session";
import type {
  CriteriosBusquedaSesiones,
  SesionActividadRepository,
} from "../domain/activity-session-repository";
import type { LogAuditoria } from "../domain/audit-log";
import type {
  CriteriosBusquedaLogs,
  LogAuditoriaRepository,
} from "../domain/audit-log-repository";
import { filtrarSesiones } from "./audit-filters";

const INACTIVIDAD_MAX_MS = 60 * 60 * 1000;
const DURACION_MAX_SESION_MS = 8 * 60 * 60 * 1000;

/** Adaptador de lectura de sesiones de actividad desde PostgreSQL vía Prisma. */
export class PrismaSesionActividadRepository implements SesionActividadRepository {
  async guardar(): Promise<void> {
    // Las sesiones se gestionan desde el módulo identity (SesionAuth).
  }

  async listar(filtros: CriteriosBusquedaSesiones = {}): Promise<SesionActividad[]> {
    const ahora = Date.now();
    const filas = await prisma.sesionAuth.findMany({
      include: {
        usuario: {
          select: {
            publicId: true,
            nombre: true,
            apellido: true,
            email: true,
            rol: true,
          },
        },
      },
      orderBy: { createdAt: "desc" },
      take: 200,
    });

    const snapshots: SesionActividadSnapshot[] = filas.map((fila) => {
      const limitePorDuracionMs = Math.min(
        fila.expiraEn.getTime(),
        fila.createdAt.getTime() + DURACION_MAX_SESION_MS,
      );
      const expiroPorInactividad =
        ahora - fila.ultimaActividadEn.getTime() > INACTIVIDAD_MAX_MS;
      const activa =
        !fila.revocada &&
        limitePorDuracionMs > ahora &&
        !expiroPorInactividad;
      const salidaMs = activa
        ? ahora
        : expiroPorInactividad && !fila.revocada
          ? Math.min(limitePorDuracionMs, fila.ultimaActividadEn.getTime() + INACTIVIDAD_MAX_MS)
          : Math.min(ahora, limitePorDuracionMs);
      const duracionMinutos = Math.max(
        0,
        Math.round((salidaMs - fila.createdAt.getTime()) / 60_000),
      );

      return {
        id: fila.publicId,
        usuarioId: fila.usuario.publicId,
        usuarioNombre: `${fila.usuario.nombre} ${fila.usuario.apellido}`.trim(),
        usuarioEmail: fila.usuario.email,
        usuarioRol: fila.usuario.rol,
        inicioEn: fila.createdAt.toISOString(),
        salidaEn: activa ? null : new Date(salidaMs).toISOString(),
        duracionMinutos,
        activa,
        ip: "—",
        dispositivo: fila.ultimaRuta ? `Web · ${fila.ultimaRuta}` : "Sesión web",
        accionesCount: 0,
      };
    });

    return filtrarSesiones(snapshots, filtros).map((item) => SesionActividad.restaurar(item));
  }
}

/** Adaptador de lectura de logs de auditoría (pendiente de tabla dedicada en Prisma). */
export class PrismaLogAuditoriaRepository implements LogAuditoriaRepository {
  async guardar(): Promise<void> {
    // Pendiente de tabla dedicada de auditoría.
  }

  async listar(_filtros: CriteriosBusquedaLogs = {}): Promise<LogAuditoria[]> {
    return [];
  }
}

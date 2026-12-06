import { INACTIVIDAD_MAX_MS } from "@/modules/identity";
import { prisma } from "@/shared/infrastructure/prisma/client";
import { LIMITES_SESION, SesionActividad } from "../domain/activity-session";
import type {
  CriteriosBusquedaSesiones,
  SesionActividadRepository,
} from "../domain/activity-session-repository";
import { LogAuditoria, type LogAuditoriaSnapshot } from "../domain/audit-log";
import type {
  CriteriosBusquedaLogs,
  LogAuditoriaRepository,
} from "../domain/audit-log-repository";
import type { ValorAuditoriaDominio } from "../domain/audit-types";
import { filtrarLogs, filtrarSesiones } from "./audit-filters";

type JsonInput = Record<string, ValorAuditoriaDominio>;

function aRegistroAuditoriaMap(raw: unknown): JsonInput | null {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return null;
  const resultado: JsonInput = {};
  for (const [clave, valor] of Object.entries(raw)) {
    if (
      typeof valor === "string" ||
      typeof valor === "number" ||
      typeof valor === "boolean" ||
      valor === null
    ) {
      resultado[clave] = valor;
    }
  }
  return Object.keys(resultado).length > 0 ? resultado : null;
}

function acotarTexto(valor: string, max: number): string {
  const limpio = valor.trim();
  if (limpio.length <= max) return limpio;
  return `${limpio.slice(0, max - 1)}…`;
}

/** Adaptador Prisma de sesiones reales consultando `sesiones_auth` y conteo de eventos. */
export class PrismaSesionActividadRepository implements SesionActividadRepository {
  async guardar(): Promise<void> {
    // Las sesiones se crean y actualizan en el slice identity.
  }

  async listar(filtros: CriteriosBusquedaSesiones = {}): Promise<SesionActividad[]> {
    const ahora = new Date();
    const filas = await prisma.sesionAuth.findMany({
      include: {
        usuario: {
          select: {
            id: true,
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

    const usuarioIds = [...new Set(filas.map((f) => f.usuario.id))];
    const logsUsuario =
      usuarioIds.length > 0
        ? await prisma.registroAuditoria.findMany({
            where: { usuarioId: { in: usuarioIds } },
            select: { usuarioId: true, fechaEn: true },
          })
        : [];

    // Orden cronológico por usuario para delimitar la ventana de cada sesión.
    const sesionesPorUsuario = new Map<number, Date[]>();
    for (const fila of filas) {
      const lista = sesionesPorUsuario.get(fila.usuario.id) ?? [];
      lista.push(fila.createdAt);
      sesionesPorUsuario.set(fila.usuario.id, lista);
    }
    for (const lista of sesionesPorUsuario.values()) {
      lista.sort((a, b) => a.getTime() - b.getTime());
    }

    const items = filas.map((fila) => {
      const inactivaPorTiempo =
        ahora.getTime() - fila.ultimaActividadEn.getTime() > INACTIVIDAD_MAX_MS;
      const activa = !fila.revocada && fila.expiraEn > ahora && !inactivaPorTiempo;
      const salidaBase =
        fila.revocada || inactivaPorTiempo
          ? fila.cerradaEn ?? fila.ultimaActividadEn ?? fila.createdAt
          : fila.expiraEn <= ahora
            ? fila.cerradaEn ?? fila.expiraEn
            : null;
      const finReal = activa ? ahora : salidaBase ?? fila.createdAt;
      const duracionMinutos = Math.max(
        1,
        Math.round((finReal.getTime() - fila.createdAt.getTime()) / 60_000),
      );

      const inicios = sesionesPorUsuario.get(fila.usuario.id) ?? [];
      const idx = inicios.findIndex((d) => d.getTime() === fila.createdAt.getTime());
      const siguienteInicio = idx >= 0 ? inicios[idx + 1] : undefined;
      const finVentana = activa ? ahora : siguienteInicio ?? fila.expiraEn;

      const accionesCount = logsUsuario.filter(
        (l) =>
          l.usuarioId === fila.usuario.id &&
          l.fechaEn >= fila.createdAt &&
          l.fechaEn <= finVentana,
      ).length;

      const dispositivoBase = fila.dispositivo?.trim();
      const ultimaRuta = fila.ultimaRuta?.trim();
      const dispositivo = acotarTexto(
        dispositivoBase && ultimaRuta
          ? `${dispositivoBase} · ${ultimaRuta}`
          : dispositivoBase || (ultimaRuta ? `Última ruta: ${ultimaRuta}` : "Navegador web"),
        LIMITES_SESION.dispositivo,
      );
      const ip = acotarTexto(fila.ip?.trim() || "Sesión web", LIMITES_SESION.ip);

      return {
        id: fila.publicId,
        usuarioId: fila.usuario.publicId,
        usuarioNombre: `${fila.usuario.nombre} ${fila.usuario.apellido}`.trim(),
        usuarioEmail: fila.usuario.email,
        usuarioRol: fila.usuario.rol,
        inicioEn: fila.createdAt.toISOString(),
        salidaEn: salidaBase ? salidaBase.toISOString() : null,
        duracionMinutos,
        activa,
        ip,
        dispositivo,
        accionesCount,
      };
    });

    return filtrarSesiones(items, filtros).map((item) => SesionActividad.restaurar(item));
  }
}

/** Adaptador Prisma para consultar y guardar registros de auditoría en PostgreSQL. */
export class PrismaLogAuditoriaRepository implements LogAuditoriaRepository {
  async guardar(log: LogAuditoria): Promise<void> {
    const dto = log.toDto();
    const usuario = await prisma.usuario.findUnique({
      where: { publicId: dto.usuarioId },
      select: { id: true, nombre: true, apellido: true },
    });
    if (!usuario) return;

    const nombreResuelto =
      dto.usuarioNombre && dto.usuarioNombre !== "Usuario"
        ? dto.usuarioNombre
        : `${usuario.nombre} ${usuario.apellido}`.trim();

    await prisma.registroAuditoria.upsert({
      where: { publicId: dto.id },
      create: {
        publicId: dto.id,
        usuarioId: usuario.id,
        usuarioNombre: nombreResuelto,
        usuarioRol: dto.usuarioRol,
        accion: dto.accion,
        modulo: dto.modulo,
        entidadTipo: dto.entidadTipo,
        entidadId: dto.entidadId,
        entidadEtiqueta: dto.entidadEtiqueta,
        resumen: dto.resumen,
        ...(dto.antes ? { antes: dto.antes } : {}),
        ...(dto.despues ? { despues: dto.despues } : {}),
        ip: dto.ip,
        fechaEn: new Date(dto.fechaEn),
      },
      update: {},
    });
  }

  async listar(filtros: CriteriosBusquedaLogs = {}): Promise<LogAuditoria[]> {
    const filas = await prisma.registroAuditoria.findMany({
      where: {
        ...(filtros.rol && filtros.rol !== "TODOS" ? { usuarioRol: filtros.rol } : {}),
        ...(filtros.accion && filtros.accion !== "TODOS" ? { accion: filtros.accion } : {}),
        ...(filtros.modulo && filtros.modulo !== "TODOS" ? { modulo: filtros.modulo } : {}),
      },
      include: {
        usuario: { select: { publicId: true } },
      },
      orderBy: { fechaEn: "desc" },
      take: 500,
    });

    const items: LogAuditoriaSnapshot[] = filas.map((fila) => ({
      id: fila.publicId,
      fechaEn: fila.fechaEn.toISOString(),
      usuarioId: fila.usuario.publicId,
      usuarioNombre: fila.usuarioNombre,
      usuarioRol: fila.usuarioRol,
      accion: fila.accion,
      modulo: fila.modulo as LogAuditoriaSnapshot["modulo"],
      entidadTipo: fila.entidadTipo,
      entidadId: fila.entidadId,
      entidadEtiqueta: fila.entidadEtiqueta,
      resumen: fila.resumen,
      antes: aRegistroAuditoriaMap(fila.antes),
      despues: aRegistroAuditoriaMap(fila.despues),
      ip: fila.ip,
    }));

    return filtrarLogs(items, filtros).map((item) => LogAuditoria.restaurar(item));
  }
}

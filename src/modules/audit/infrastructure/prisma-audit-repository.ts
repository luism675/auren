import { INACTIVIDAD_MAX_MS } from "@/modules/identity";
import { prisma } from "@/shared/infrastructure/prisma/client";
import { LIMITES_SESION, SesionActividad } from "../domain/activity-session";
import type {
  CriteriosBusquedaSesiones,
  ResumenSesiones,
  SesionActividadRepository,
  UsuarioConSesiones,
} from "../domain/activity-session-repository";
import { LogAuditoria, type LogAuditoriaSnapshot } from "../domain/audit-log";
import type {
  CriteriosBusquedaLogs,
  LogAuditoriaRepository,
  ResumenLogs,
} from "../domain/audit-log-repository";
import type { PaginaFilas, RangoDia, RangoFilas } from "../domain/audit-page";
import type { ValorAuditoriaDominio } from "../domain/audit-types";
import {
  sqlAccionesPorSesion,
  sqlPaginaLogs,
  sqlPaginaSesiones,
  sqlPaginaUsuarios,
  sqlResumenSesiones,
  type FilaPagina,
  type FilaUsuario,
} from "./audit-list-sql";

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

function conId<T extends FilaPagina>(filas: T[]): (T & { id: number })[] {
  return filas.filter((fila): fila is T & { id: number } => fila.id !== null);
}

/** Adaptador Prisma de sesiones reales consultando `sesiones_auth` y conteo de eventos. */
export class PrismaSesionActividadRepository implements SesionActividadRepository {
  async guardar(): Promise<void> {
    // Las sesiones se crean y actualizan en el slice identity.
  }

  async listarPagina(
    filtros: CriteriosBusquedaSesiones,
    rango: RangoFilas,
    ahora: Date,
  ): Promise<PaginaFilas<SesionActividad>> {
    const filas = await prisma.$queryRaw<FilaPagina[]>(sqlPaginaSesiones(filtros, rango, ahora));
    const ids = conId(filas).map((fila) => fila.id);
    const sesiones = await this.cargar(ids, ahora);
    return { items: ids.flatMap((id) => sesiones.get(id) ?? []), total: filas[0]?.total ?? 0 };
  }

  async listarUsuariosPagina(
    filtros: CriteriosBusquedaSesiones,
    rango: RangoFilas,
    ahora: Date,
  ): Promise<PaginaFilas<UsuarioConSesiones>> {
    const filas = await prisma.$queryRaw<FilaUsuario[]>(sqlPaginaUsuarios(filtros, rango, ahora));
    const usuarios = conId(filas);
    const sesiones = await this.cargar(
      usuarios.map((fila) => fila.id),
      ahora,
    );
    return {
      items: usuarios.flatMap((fila) => {
        const ultimaSesion = sesiones.get(fila.id);
        if (!ultimaSesion) return [];
        return {
          sesionesCount: fila.sesiones,
          activasCount: fila.activas,
          minutosTotales: fila.minutos,
          ultimaSesion,
        };
      }),
      total: filas[0]?.total ?? 0,
    };
  }

  async resumir(dia: RangoDia, ahora: Date): Promise<ResumenSesiones> {
    const [fila] = await prisma.$queryRaw<ResumenSesiones[]>(sqlResumenSesiones(dia, ahora));
    return fila ?? { usuariosActivos: 0, iniciadasDia: 0, total: 0, minutosTotales: 0 };
  }

  private async cargar(ids: number[], ahora: Date): Promise<Map<number, SesionActividad>> {
    if (ids.length === 0) return new Map();
    const [filas, conteos] = await Promise.all([
      prisma.sesionAuth.findMany({
        where: { id: { in: ids } },
        include: {
          usuario: {
            select: { publicId: true, nombre: true, apellido: true, email: true, rol: true },
          },
        },
      }),
      prisma.$queryRaw<{ id: number; acciones: number }[]>(sqlAccionesPorSesion(ids, ahora)),
    ]);
    const acciones = new Map(conteos.map((c) => [c.id, c.acciones]));

    return new Map(
      filas.map((fila) => {
        const inactivaPorTiempo =
          ahora.getTime() - fila.ultimaActividadEn.getTime() > INACTIVIDAD_MAX_MS;
        const activa = !fila.revocada && fila.expiraEn > ahora && !inactivaPorTiempo;
        const salidaBase =
          fila.revocada || inactivaPorTiempo
            ? (fila.cerradaEn ?? fila.ultimaActividadEn ?? fila.createdAt)
            : fila.expiraEn <= ahora
              ? (fila.cerradaEn ?? fila.expiraEn)
              : null;
        const finReal = activa ? ahora : (salidaBase ?? fila.createdAt);
        const duracionMinutos = Math.max(
          1,
          Math.round((finReal.getTime() - fila.createdAt.getTime()) / 60_000),
        );

        const dispositivoBase = fila.dispositivo?.trim();
        const ultimaRuta = fila.ultimaRuta?.trim();
        const dispositivo = acotarTexto(
          dispositivoBase && ultimaRuta
            ? `${dispositivoBase} · ${ultimaRuta}`
            : dispositivoBase || (ultimaRuta ? `Última ruta: ${ultimaRuta}` : "Navegador web"),
          LIMITES_SESION.dispositivo,
        );
        const ip = acotarTexto(fila.ip?.trim() || "Sesión web", LIMITES_SESION.ip);

        const sesion = SesionActividad.restaurar({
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
          accionesCount: acciones.get(fila.id) ?? 0,
        });
        return [fila.id, sesion] as const;
      }),
    );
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

  async listarPagina(
    filtros: CriteriosBusquedaLogs,
    rango: RangoFilas,
  ): Promise<PaginaFilas<LogAuditoria>> {
    const pagina = await prisma.$queryRaw<FilaPagina[]>(sqlPaginaLogs(filtros, rango));
    const ids = conId(pagina).map((fila) => fila.id);
    const total = pagina[0]?.total ?? 0;
    if (ids.length === 0) return { items: [], total };

    const filas = await prisma.registroAuditoria.findMany({
      where: { id: { in: ids } },
      include: { usuario: { select: { publicId: true } } },
      orderBy: [{ fechaEn: "desc" }, { id: "desc" }],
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

    return { items: items.map((item) => LogAuditoria.restaurar(item)), total };
  }

  async resumir({ desde, hasta }: RangoDia): Promise<ResumenLogs> {
    const [eventosDia, eliminacionesTotales] = await Promise.all([
      prisma.registroAuditoria.count({ where: { fechaEn: { gte: desde, lt: hasta } } }),
      prisma.registroAuditoria.count({ where: { accion: "ELIMINAR" } }),
    ]);
    return { eventosDia, eliminacionesTotales };
  }
}

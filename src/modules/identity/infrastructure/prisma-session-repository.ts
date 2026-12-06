import { prisma } from "@/shared/infrastructure/prisma/client";
import { Sesion } from "../domain/session";
import type { SesionRepository } from "../domain/session-repository";

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

function esUuidValido(valor: string): boolean {
  return UUID_REGEX.test(valor);
}

interface FilaSesionPrisma {
  publicId: string;
  refreshTokenHash: string;
  expiraEn: Date;
  revocada: boolean;
  ultimaActividadEn: Date;
  ultimaRuta: string | null;
  ip: string | null;
  dispositivo: string | null;
  cerradaEn: Date | null;
  usuario: {
    publicId: string;
  };
}

function aEntidad(fila: FilaSesionPrisma): Sesion {
  return Sesion.restaurar({
    id: fila.publicId,
    usuarioId: fila.usuario.publicId,
    tokenHash: fila.refreshTokenHash,
    expiraEn: fila.expiraEn,
    revocada: fila.revocada,
    ultimaActividadEn: fila.ultimaActividadEn,
    ultimaRuta: fila.ultimaRuta,
    ip: fila.ip,
    dispositivo: fila.dispositivo,
    cerradaEn: fila.cerradaEn,
  });
}

/** Adaptador de persistencia de sesiones en PostgreSQL vía Prisma. */
export class PrismaSesionRepository implements SesionRepository {
  async guardar(sesion: Sesion): Promise<void> {
    const props = sesion.toPersistence();
    await prisma.sesionAuth.upsert({
      where: { publicId: props.id },
      create: {
        publicId: props.id,
        refreshTokenHash: props.tokenHash,
        expiraEn: props.expiraEn,
        revocada: props.revocada,
        ultimaActividadEn: props.ultimaActividadEn,
        ultimaRuta: props.ultimaRuta,
        ip: props.ip,
        dispositivo: props.dispositivo,
        cerradaEn: props.cerradaEn,
        usuario: { connect: { publicId: props.usuarioId } },
      },
      update: {
        refreshTokenHash: props.tokenHash,
        expiraEn: props.expiraEn,
        revocada: props.revocada,
        ultimaActividadEn: props.ultimaActividadEn,
        ultimaRuta: props.ultimaRuta,
        ip: props.ip,
        dispositivo: props.dispositivo,
        cerradaEn: props.cerradaEn,
      },
    });
  }

  async buscarPorTokenHash(tokenHash: string): Promise<Sesion | null> {
    const fila = await prisma.sesionAuth.findFirst({
      where: { refreshTokenHash: tokenHash },
      include: { usuario: { select: { publicId: true } } },
    });
    return fila ? aEntidad(fila) : null;
  }

  async buscarPorId(id: string): Promise<Sesion | null> {
    if (!esUuidValido(id)) return null;
    const fila = await prisma.sesionAuth.findFirst({
      where: { publicId: id },
      include: { usuario: { select: { publicId: true } } },
    });
    return fila ? aEntidad(fila) : null;
  }

  async revocarPorUsuarioId(usuarioId: string): Promise<void> {
    if (!esUuidValido(usuarioId)) return;
    await prisma.sesionAuth.updateMany({
      where: {
        usuario: { publicId: usuarioId },
        revocada: false,
      },
      data: { revocada: true, cerradaEn: new Date() },
    });
  }
}

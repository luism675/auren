import { prisma } from "@/shared/infrastructure/prisma/client";
import { Valoracion, type ValoracionSnapshot } from "../domain/rating";
import type { CriteriosBusquedaValoraciones, ValoracionRepository } from "../domain/rating-repository";
import { filterRatings } from "./retention-filters";

const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

const INCLUDE_VALORACION = {
  orden: {
    include: {
      cliente: {
        select: { tipo: true, nombre: true, apellido: true, telefono: true },
      },
      servicio: { select: { nombre: true } },
      tecnico: { select: { nombre: true, apellido: true } },
    },
  },
} as const;

interface FilaValoracionPrisma {
  publicId: string;
  conforme: boolean;
  puntaje: number | null;
  comentario: string | null;
  atendidaEn: Date | null;
  createdAt: Date;
  orden: {
    publicId: string;
    numero: number;
    cliente: {
      tipo: string;
      nombre: string;
      apellido: string | null;
      telefono: string;
    };
    servicio: { nombre: string };
    tecnico: { nombre: string; apellido: string } | null;
  };
}

function nombreCliente(c: FilaValoracionPrisma["orden"]["cliente"]): string {
  if (c.tipo === "EMPRESA") return c.nombre.trim();
  return `${c.nombre} ${c.apellido ?? ""}`.trim();
}

function aSnapshot(fila: FilaValoracionPrisma): ValoracionSnapshot {
  return {
    id: fila.publicId,
    ordenId: fila.orden.publicId,
    ordenNumero: fila.orden.numero,
    clienteNombre: nombreCliente(fila.orden.cliente),
    clienteTelefono: fila.orden.cliente.telefono,
    servicioNombre: fila.orden.servicio.nombre,
    tecnicoNombre: fila.orden.tecnico
      ? `${fila.orden.tecnico.nombre} ${fila.orden.tecnico.apellido}`.trim()
      : null,
    conforme: fila.conforme,
    puntaje: fila.puntaje,
    comentario: fila.comentario,
    atendidaEn: fila.atendidaEn ? fila.atendidaEn.toISOString() : null,
    createdAt: fila.createdAt.toISOString(),
  };
}

/** Adaptador Prisma de persistencia para valoraciones posservicio. */
export class PrismaValoracionRepository implements ValoracionRepository {
  async guardar(valoracion: Valoracion): Promise<void> {
    const d = valoracion.toDto();
    const orden = UUID_REGEX.test(d.ordenId)
      ? await prisma.ordenServicio.findUnique({
          where: { publicId: d.ordenId },
          select: { id: true },
        })
      : null;

    if (!orden) {
      throw new Error("Orden asociada a la valoración no encontrada");
    }

    const atendidaEn = d.atendidaEn ? new Date(d.atendidaEn) : null;

    await prisma.valoracion.upsert({
      where: { ordenId: orden.id },
      create: {
        publicId: d.id,
        ordenId: orden.id,
        conforme: d.conforme,
        puntaje: d.puntaje,
        comentario: d.comentario,
        atendidaEn,
        createdAt: new Date(d.createdAt),
      },
      update: {
        conforme: d.conforme,
        puntaje: d.puntaje,
        comentario: d.comentario,
        atendidaEn,
      },
    });
  }

  async buscarPorId(id: string): Promise<Valoracion | null> {
    if (!UUID_REGEX.test(id)) return null;
    const fila = await prisma.valoracion.findFirst({
      where: { publicId: id, orden: { deletedAt: null } },
      include: INCLUDE_VALORACION,
    });
    return fila ? Valoracion.restaurar(aSnapshot(fila)) : null;
  }

  async buscarPorOrdenId(ordenId: string): Promise<Valoracion | null> {
    if (!UUID_REGEX.test(ordenId)) return null;
    const fila = await prisma.valoracion.findFirst({
      where: { orden: { publicId: ordenId, deletedAt: null } },
      include: INCLUDE_VALORACION,
    });
    return fila ? Valoracion.restaurar(aSnapshot(fila)) : null;
  }

  async listar(filtros: CriteriosBusquedaValoraciones = {}): Promise<Valoracion[]> {
    const filas = await prisma.valoracion.findMany({
      where: { orden: { deletedAt: null } },
      include: INCLUDE_VALORACION,
      orderBy: { createdAt: "desc" },
    });
    const filtrados = filterRatings(filas.map(aSnapshot), filtros);
    return filtrados.map((item) => Valoracion.restaurar(item));
  }

  async listarTodas(): Promise<Valoracion[]> {
    const filas = await prisma.valoracion.findMany({
      where: { orden: { deletedAt: null } },
      include: INCLUDE_VALORACION,
      orderBy: { createdAt: "desc" },
    });
    return filas.map((fila) => Valoracion.restaurar(aSnapshot(fila)));
  }
}

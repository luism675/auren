import { prisma } from "@/shared/infrastructure/prisma/client";
import { normalizarRutaArchivo, rutasGuardadas } from "@/shared/infrastructure/storage/internal-path";
import { Evidencia, type TipoEvidenciaDominio } from "../domain/evidence";
import type { EvidenciaRepository } from "../domain/evidence-repository";

const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function esUuidValido(valor: string): boolean {
  return UUID_REGEX.test(valor);
}

const INCLUDE_RELACIONES = {
  orden: { select: { publicId: true } },
  subidaPor: { select: { publicId: true } },
} as const;

interface FilaEvidenciaPrisma {
  publicId: string;
  tipo: string;
  ruta: string;
  createdAt: Date;
  orden: { publicId: string };
  subidaPor: { publicId: string } | null;
}

function aEntidad(fila: FilaEvidenciaPrisma): Evidencia {
  return Evidencia.restaurar({
    id: fila.publicId,
    ordenId: fila.orden.publicId,
    tipo: fila.tipo as TipoEvidenciaDominio,
    ruta: normalizarRutaArchivo(fila.ruta),
    subidaPorId: fila.subidaPor?.publicId ?? null,
    createdAt: fila.createdAt.toISOString(),
  });
}

/** Adaptador de persistencia de evidencias fotográficas en PostgreSQL vía Prisma. */
export class PrismaEvidenciaRepository implements EvidenciaRepository {
  async guardar(evidencia: Evidencia): Promise<void> {
    const r = evidencia.toRecord();
    const [orden, usuario] = await Promise.all([
      esUuidValido(r.ordenId)
        ? prisma.ordenServicio.findUnique({ where: { publicId: r.ordenId }, select: { id: true } })
        : Promise.resolve(null),
      r.subidaPorId && esUuidValido(r.subidaPorId)
        ? prisma.usuario.findUnique({ where: { publicId: r.subidaPorId }, select: { id: true } })
        : Promise.resolve(null),
    ]);

    if (!orden) {
      throw new Error("Orden de servicio no encontrada en base de datos para guardar evidencia");
    }

    await prisma.evidencia.upsert({
      where: { publicId: r.id },
      create: {
        publicId: r.id,
        ordenId: orden.id,
        tipo: r.tipo,
        ruta: r.ruta,
        subidaPorId: usuario?.id ?? null,
        createdAt: new Date(r.createdAt),
      },
      update: {
        tipo: r.tipo,
        ruta: r.ruta,
        subidaPorId: usuario?.id ?? null,
      },
    });
  }

  async buscarPorId(id: string): Promise<Evidencia | null> {
    if (!esUuidValido(id)) return null;
    const fila = await prisma.evidencia.findUnique({
      where: { publicId: id },
      include: INCLUDE_RELACIONES,
    });
    return fila ? aEntidad(fila) : null;
  }

  async buscarPorRuta(ruta: string): Promise<Evidencia | null> {
    const fila = await prisma.evidencia.findFirst({
      where: { ruta: { in: rutasGuardadas(ruta) } },
      include: INCLUDE_RELACIONES,
    });
    return fila ? aEntidad(fila) : null;
  }

  async listarPorOrden(ordenId: string): Promise<Evidencia[]> {
    if (!esUuidValido(ordenId)) return [];
    const filas = await prisma.evidencia.findMany({
      where: { orden: { publicId: ordenId, deletedAt: null } },
      include: INCLUDE_RELACIONES,
      orderBy: [{ createdAt: "asc" }, { id: "asc" }],
    });
    return filas.map(aEntidad);
  }

  async eliminar(id: string): Promise<void> {
    if (!esUuidValido(id)) return;
    await prisma.evidencia.deleteMany({ where: { publicId: id } });
  }
}

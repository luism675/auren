import { prisma } from "@/shared/infrastructure/prisma/client";
import { Referido, type EstadoReferidoDominio, type ReferidoSnapshot } from "../domain/referral";
import type { CriteriosBusquedaReferidos, ReferidoRepository } from "../domain/referral-repository";
import { filterReferrals } from "./retention-filters";

const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

const INCLUDE_REFERIDO = {
  referidor: {
    select: {
      publicId: true,
      tipo: true,
      nombre: true,
      apellido: true,
      telefono: true,
      codigoReferido: true,
    },
  },
} as const;

interface FilaReferidoPrisma {
  publicId: string;
  nombre: string;
  telefono: string;
  estado: EstadoReferidoDominio;
  recompensaEntregada: boolean;
  notas: string | null;
  createdAt: Date;
  referidor: {
    publicId: string;
    tipo: string;
    nombre: string;
    apellido: string | null;
    telefono: string;
    codigoReferido: string;
  };
}

function nombreReferidor(r: FilaReferidoPrisma["referidor"]): string {
  if (r.tipo === "EMPRESA") return r.nombre.trim();
  return `${r.nombre} ${r.apellido ?? ""}`.trim();
}

function aSnapshot(fila: FilaReferidoPrisma): ReferidoSnapshot {
  return {
    id: fila.publicId,
    referidorId: fila.referidor.publicId,
    referidorNombre: nombreReferidor(fila.referidor),
    referidorTelefono: fila.referidor.telefono,
    referidorCodigo: fila.referidor.codigoReferido,
    nombre: fila.nombre,
    telefono: fila.telefono,
    estado: fila.estado,
    recompensaEntregada: fila.recompensaEntregada,
    notas: fila.notas,
    createdAt: fila.createdAt.toISOString(),
  };
}

/** Adaptador Prisma de persistencia para el programa de referidos. */
export class PrismaReferidoRepository implements ReferidoRepository {
  async guardar(referido: Referido): Promise<void> {
    const d = referido.toDto();
    const referidor = UUID_REGEX.test(d.referidorId)
      ? await prisma.cliente.findUnique({
          where: { publicId: d.referidorId },
          select: { id: true },
        })
      : null;

    if (!referidor) {
      throw new Error("Cliente referidor no encontrado");
    }

    await prisma.referido.upsert({
      where: { publicId: d.id },
      create: {
        publicId: d.id,
        referidorId: referidor.id,
        nombre: d.nombre,
        telefono: d.telefono,
        estado: d.estado,
        recompensaEntregada: d.recompensaEntregada,
        notas: d.notas,
        createdAt: new Date(d.createdAt),
      },
      update: {
        nombre: d.nombre,
        telefono: d.telefono,
        estado: d.estado,
        recompensaEntregada: d.recompensaEntregada,
        notas: d.notas,
      },
    });
  }

  async buscarPorId(id: string): Promise<Referido | null> {
    if (!UUID_REGEX.test(id)) return null;
    const fila = await prisma.referido.findUnique({
      where: { publicId: id },
      include: INCLUDE_REFERIDO,
    });
    return fila ? Referido.restaurar(aSnapshot(fila)) : null;
  }

  async listar(filtros: CriteriosBusquedaReferidos = {}): Promise<Referido[]> {
    const filas = await prisma.referido.findMany({
      include: INCLUDE_REFERIDO,
      orderBy: { createdAt: "desc" },
    });
    const filtrados = filterReferrals(filas.map(aSnapshot), filtros);
    return filtrados.map((item) => Referido.restaurar(item));
  }

  async listarTodos(): Promise<Referido[]> {
    const filas = await prisma.referido.findMany({
      include: INCLUDE_REFERIDO,
      orderBy: { createdAt: "desc" },
    });
    return filas.map((fila) => Referido.restaurar(aSnapshot(fila)));
  }
}

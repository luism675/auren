import { prisma } from "@/shared/infrastructure/prisma/client";
import { Prisma } from "@/shared/infrastructure/prisma/generated/client";
import type { PaginaDe, PaginaSolicitada } from "../domain/page";
import { Referido, type EstadoReferidoDominio, type ReferidoSnapshot } from "../domain/referral";
import type { CriteriosBusquedaReferidos, ReferidoRepository } from "../domain/referral-repository";
import { consultarPagina, ordenarPorIds } from "./page-sql";
import { condicionBusqueda, NOMBRE_CLIENTE } from "./retention-sql";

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

  async listar(
    { q, estado }: CriteriosBusquedaReferidos,
    pagina: PaginaSolicitada,
  ): Promise<PaginaDe<Referido>> {
    const porEstado =
      estado && estado !== "TODOS"
        ? Prisma.sql`AND r.estado = ${estado}::"EstadoReferido"`
        : Prisma.empty;
    const busqueda = condicionBusqueda(q, {
      textos: [Prisma.sql`r.nombre`, NOMBRE_CLIENTE, Prisma.sql`c."codigoReferido"`],
      telefono: Prisma.sql`r.telefono`,
    });
    const { ids, total } = await consultarPagina(
      {
        id: Prisma.sql`r.id`,
        desde: Prisma.sql`referidos r JOIN clientes c ON c.id = r."referidorId"`,
        donde: Prisma.sql`TRUE ${porEstado} ${busqueda}`,
        orden: Prisma.sql`r."createdAt" DESC, r.id DESC`,
      },
      pagina,
    );
    const filas = await prisma.referido.findMany({
      where: { id: { in: ids } },
      include: INCLUDE_REFERIDO,
    });
    return {
      items: ordenarPorIds(filas, ids).map((fila) => Referido.restaurar(aSnapshot(fila))),
      total,
    };
  }
}

import { prisma } from "@/shared/infrastructure/prisma/client";
import type {
  PortalTokenRecord,
  PortalTokenRepository,
} from "../domain/portal-token-repository";

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

const INCLUDE_CLIENTE_PUBLIC_ID = {
  cliente: { select: { publicId: true } },
} as const;

interface FilaPortalToken {
  publicId: string;
  expiraEn: Date;
  revocadoEn: Date | null;
  ultimoUsoEn: Date | null;
  createdAt: Date;
  cliente: { publicId: string };
}

function aRecord(fila: FilaPortalToken): PortalTokenRecord {
  return {
    id: fila.publicId,
    clienteId: fila.cliente.publicId,
    expiraEn: fila.expiraEn.toISOString(),
    revocadoEn: fila.revocadoEn ? fila.revocadoEn.toISOString() : null,
    ultimoUsoEn: fila.ultimoUsoEn ? fila.ultimoUsoEn.toISOString() : null,
    createdAt: fila.createdAt.toISOString(),
  };
}

/** Adaptador Prisma para emitir, consultar y revocar enlaces de portal. */
export class PrismaPortalTokenRepository implements PortalTokenRepository {
  async crear(input: {
    id: string;
    clienteId: string;
    tokenHash: string;
    expiraEn: Date;
    creadoPorId: string | null;
  }): Promise<PortalTokenRecord> {
    if (!UUID_REGEX.test(input.clienteId)) {
      throw new Error("Identificador de cliente inválido");
    }

    const cliente = await prisma.cliente.findFirst({
      where: { publicId: input.clienteId, deletedAt: null },
      select: { id: true },
    });
    if (!cliente) {
      throw new Error("Cliente asociado al enlace no encontrado");
    }

    const usuario =
      input.creadoPorId && UUID_REGEX.test(input.creadoPorId)
        ? await prisma.usuario.findUnique({
            where: { publicId: input.creadoPorId },
            select: { id: true },
          })
        : null;

    const creado = await prisma.portalToken.create({
      data: {
        publicId: input.id,
        clienteId: cliente.id,
        tokenHash: input.tokenHash,
        expiraEn: input.expiraEn,
        creadoPorId: usuario?.id ?? null,
      },
      include: INCLUDE_CLIENTE_PUBLIC_ID,
    });

    return aRecord(creado);
  }

  async listarPorCliente(clienteId: string): Promise<PortalTokenRecord[]> {
    if (!UUID_REGEX.test(clienteId)) return [];

    const filas = await prisma.portalToken.findMany({
      where: { cliente: { publicId: clienteId, deletedAt: null } },
      include: INCLUDE_CLIENTE_PUBLIC_ID,
      orderBy: { createdAt: "desc" },
    });

    return filas.map(aRecord);
  }

  async buscarPorId(id: string): Promise<PortalTokenRecord | null> {
    if (!UUID_REGEX.test(id)) return null;

    const fila = await prisma.portalToken.findUnique({
      where: { publicId: id },
      include: INCLUDE_CLIENTE_PUBLIC_ID,
    });

    return fila ? aRecord(fila) : null;
  }

  async revocar(id: string, revocadoEn: Date): Promise<void> {
    if (!UUID_REGEX.test(id)) return;

    await prisma.portalToken.updateMany({
      where: { publicId: id, revocadoEn: null },
      data: { revocadoEn },
    });
  }
}

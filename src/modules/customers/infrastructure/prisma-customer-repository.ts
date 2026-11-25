import { prisma } from "@/shared/infrastructure/prisma/client";
import type { Sede, SedeSnapshot } from "../domain/branch";
import { Cliente, type ClienteSnapshot, type TipoClienteDominio } from "../domain/customer";
import type { ClienteRepository } from "../domain/customer-repository";

const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

function esUuidValido(valor: string): boolean {
  return UUID_REGEX.test(valor);
}

interface FilaSedePrisma {
  publicId: string;
  nombre: string | null;
  direccion: string;
  barrio: string | null;
  municipio: string;
  linkMaps: string | null;
  tipoLugar: string | null;
  areaM2: number | null;
  contactoNombre: string | null;
  contactoTelefono: string | null;
  notas: string | null;
  activa: boolean;
}

interface FilaClientePrisma {
  publicId: string;
  tipo: string;
  nombre: string;
  apellido: string | null;
  razonSocial: string | null;
  documento: string | null;
  telefono: string;
  correo: string | null;
  codigoReferido: string;
  aceptaContacto: boolean;
  consentimientoEn: Date | null;
  notas: string | null;
  createdAt: Date;
  deletedAt: Date | null;
  sedes: FilaSedePrisma[];
}

function aSedeSnapshot(sede: FilaSedePrisma): SedeSnapshot {
  return {
    id: sede.publicId,
    nombre: sede.nombre,
    direccion: sede.direccion,
    barrio: sede.barrio,
    municipio: sede.municipio,
    linkMaps: sede.linkMaps,
    tipoLugar: sede.tipoLugar,
    areaM2: sede.areaM2 ?? null,
    contactoNombre: sede.contactoNombre,
    contactoTelefono: sede.contactoTelefono,
    notas: sede.notas,
    activa: sede.activa,
  };
}

function aEntidad(fila: FilaClientePrisma): Cliente {
  const snapshot: ClienteSnapshot = {
    id: fila.publicId,
    tipo: fila.tipo as TipoClienteDominio,
    nombre: fila.nombre,
    apellido: fila.apellido,
    razonSocial: fila.razonSocial,
    documento: fila.documento,
    telefono: fila.telefono,
    correo: fila.correo,
    codigoReferido: fila.codigoReferido,
    aceptaContacto: fila.aceptaContacto,
    consentimientoEn: fila.consentimientoEn ? fila.consentimientoEn.toISOString() : null,
    notas: fila.notas,
    createdAt: fila.createdAt.toISOString(),
    sedes: fila.sedes.map(aSedeSnapshot),
  };

  return Cliente.restaurar(snapshot, fila.deletedAt ? fila.deletedAt.toISOString() : null);
}

/** Adaptador de persistencia de clientes y sedes en PostgreSQL vía Prisma. */
export class PrismaClienteRepository implements ClienteRepository {
  async guardar(cliente: Cliente): Promise<void> {
    const dto = cliente.toDto();
    const datosCliente = {
      tipo: dto.tipo,
      nombre: dto.nombre,
      apellido: dto.apellido,
      razonSocial: dto.razonSocial,
      documento: dto.documento,
      telefono: dto.telefono,
      correo: dto.correo,
      aceptaContacto: dto.aceptaContacto,
      consentimientoEn: dto.consentimientoEn ? new Date(dto.consentimientoEn) : null,
      notas: dto.notas,
      deletedAt: cliente.deletedAt ? new Date(cliente.deletedAt) : null,
    };

    await prisma.$transaction(async (tx) => {
      const fila = await tx.cliente.upsert({
        where: { publicId: dto.id },
        create: {
          publicId: dto.id,
          ...datosCliente,
          codigoReferido: dto.codigoReferido,
          createdAt: new Date(dto.createdAt),
        },
        update: datosCliente,
        select: { id: true },
      });

      if (cliente.estaArchivado()) return;

      for (const sede of dto.sedes) {
        const datosSede = {
          nombre: sede.nombre,
          direccion: sede.direccion,
          barrio: sede.barrio,
          municipio: sede.municipio,
          linkMaps: sede.linkMaps,
          tipoLugar: sede.tipoLugar,
          areaM2: sede.areaM2,
          contactoNombre: sede.contactoNombre,
          contactoTelefono: sede.contactoTelefono,
          notas: sede.notas,
          activa: sede.activa,
        };

        await tx.sede.upsert({
          where: { publicId: sede.id },
          create: {
            publicId: sede.id,
            clienteId: fila.id,
            ...datosSede,
          },
          update: datosSede,
        });
      }
    });
  }

  async buscarPorId(id: string): Promise<Cliente | null> {
    if (!esUuidValido(id)) return null;
    const fila = await prisma.cliente.findFirst({
      where: { publicId: id, deletedAt: null },
      include: { sedes: { orderBy: { id: "asc" } } },
    });
    return fila ? aEntidad(fila) : null;
  }

  async buscarPorSedeId(sedeId: string): Promise<{ cliente: Cliente; sede: Sede } | null> {
    if (!esUuidValido(sedeId)) return null;
    const fila = await prisma.sede.findUnique({
      where: { publicId: sedeId },
      include: {
        cliente: {
          include: { sedes: { orderBy: { id: "asc" } } },
        },
      },
    });
    if (!fila) return null;

    const cliente = aEntidad(fila.cliente);
    const sede = cliente.buscarSede(sedeId);
    return sede ? { cliente, sede } : null;
  }

  async listarTodos(): Promise<Cliente[]> {
    const filas = await prisma.cliente.findMany({
      where: { deletedAt: null },
      include: { sedes: { orderBy: { id: "asc" } } },
      orderBy: { createdAt: "desc" },
    });
    return filas.map(aEntidad);
  }

  async existePorTelefono(telefono: string): Promise<boolean> {
    const digits = telefono.replace(/\D/g, "");
    if (!digits) return false;
    const match = await prisma.cliente.findFirst({
      where: { telefono: digits, deletedAt: null },
      select: { id: true },
    });
    return match !== null;
  }

  async listarCodigosReferido(): Promise<string[]> {
    const filas = await prisma.cliente.findMany({
      select: { codigoReferido: true },
    });
    return filas.map((f) => f.codigoReferido);
  }
}

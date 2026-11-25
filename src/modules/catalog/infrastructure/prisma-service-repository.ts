import { prisma } from "@/shared/infrastructure/prisma/client";
import { Servicio, type ServicioSnapshot } from "../domain/service";
import type {
  CriteriosBusquedaServicios,
  ServicioRepository,
} from "../domain/service-repository";
import { filtrarServicios } from "./service-filters";

const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

function esUuidValido(valor: string): boolean {
  return UUID_REGEX.test(valor);
}

interface FilaServicioPrisma {
  publicId: string;
  nombre: string;
  descripcion: string | null;
  precioMinM2: { toNumber(): number } | null;
  precioMaxM2: { toNumber(): number } | null;
  frecuenciaRefuerzoDias: number | null;
  requiereCertificado: boolean;
  activo: boolean;
}

function aSnapshot(fila: FilaServicioPrisma): ServicioSnapshot {
  return {
    id: fila.publicId,
    nombre: fila.nombre,
    descripcion: fila.descripcion,
    precioMinM2: fila.precioMinM2 ? fila.precioMinM2.toNumber() : null,
    precioMaxM2: fila.precioMaxM2 ? fila.precioMaxM2.toNumber() : null,
    frecuenciaRefuerzoDias: fila.frecuenciaRefuerzoDias,
    requiereCertificado: fila.requiereCertificado,
    activo: fila.activo,
  };
}

/** Adaptador de persistencia de servicios en PostgreSQL vía Prisma. */
export class PrismaServicioRepository implements ServicioRepository {
  async guardar(servicio: Servicio): Promise<void> {
    const d = servicio.toDto();
    const datos = {
      nombre: d.nombre,
      descripcion: d.descripcion,
      precioMinM2: d.precioMinM2,
      precioMaxM2: d.precioMaxM2,
      frecuenciaRefuerzoDias: d.frecuenciaRefuerzoDias,
      requiereCertificado: d.requiereCertificado,
      activo: d.activo,
    };

    await prisma.servicio.upsert({
      where: { publicId: d.id },
      create: { publicId: d.id, ...datos },
      update: datos,
    });
  }

  async buscarPorId(id: string): Promise<Servicio | null> {
    if (!esUuidValido(id)) return null;
    const fila = await prisma.servicio.findUnique({ where: { publicId: id } });
    return fila ? Servicio.restaurar(aSnapshot(fila)) : null;
  }

  async buscarPorNombre(nombre: string): Promise<Servicio | null> {
    const limpio = nombre.trim();
    if (!limpio) return null;
    const fila = await prisma.servicio.findFirst({
      where: { nombre: { equals: limpio, mode: "insensitive" } },
    });
    return fila ? Servicio.restaurar(aSnapshot(fila)) : null;
  }

  async listar(filtros: CriteriosBusquedaServicios = {}): Promise<Servicio[]> {
    const filas = await prisma.servicio.findMany({
      where: {
        ...(filtros.estado === "ACTIVOS" ? { activo: true } : {}),
        ...(filtros.estado === "INACTIVOS" ? { activo: false } : {}),
        ...(filtros.soloCertificado ? { requiereCertificado: true } : {}),
      },
    });
    const filtrados = filtrarServicios(filas.map(aSnapshot), filtros);
    return filtrados.map((snap) => Servicio.restaurar(snap));
  }
}

import { prisma } from "@/shared/infrastructure/prisma/client";
import { OrdenServicio } from "../domain/work-order";
import type { OrdenRepository } from "../domain/work-order-repository";
import { aOrdenRecord } from "./prisma-work-order-mapper";

const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

function esUuidValido(valor: string): boolean {
  return UUID_REGEX.test(valor);
}

const INCLUDE_RELACIONES = {
  cliente: { select: { publicId: true } },
  sede: { select: { publicId: true } },
  servicio: { select: { publicId: true } },
  tecnico: { select: { publicId: true } },
  ordenOrigen: { select: { publicId: true } },
} as const;

/** Adaptador de persistencia de órdenes de servicio en PostgreSQL vía Prisma. */
export class PrismaOrdenRepository implements OrdenRepository {
  async guardar(orden: OrdenServicio): Promise<void> {
    const r = orden.toRecord();
    const [cliente, sede, servicio, tecnico, ordenOrigen] = await Promise.all([
      esUuidValido(r.clienteId)
        ? prisma.cliente.findUnique({ where: { publicId: r.clienteId }, select: { id: true } })
        : Promise.resolve(null),
      esUuidValido(r.sedeId)
        ? prisma.sede.findUnique({ where: { publicId: r.sedeId }, select: { id: true } })
        : Promise.resolve(null),
      esUuidValido(r.servicioId)
        ? prisma.servicio.findUnique({ where: { publicId: r.servicioId }, select: { id: true } })
        : Promise.resolve(null),
      r.tecnicoId && esUuidValido(r.tecnicoId)
        ? prisma.usuario.findUnique({ where: { publicId: r.tecnicoId }, select: { id: true } })
        : Promise.resolve(null),
      r.ordenOrigenId && esUuidValido(r.ordenOrigenId)
        ? prisma.ordenServicio.findUnique({
            where: { publicId: r.ordenOrigenId },
            select: { id: true },
          })
        : Promise.resolve(null),
    ]);

    if (!cliente || !sede || !servicio) {
      throw new Error("Referencia de orden no encontrada en base de datos");
    }

    const datos = {
      clienteId: cliente.id,
      sedeId: sede.id,
      servicioId: servicio.id,
      tecnicoId: tecnico?.id ?? null,
      ordenOrigenId: ordenOrigen?.id ?? null,
      solicitadaPorCliente: r.solicitadaPorCliente ?? false,
      estado: r.estado,
      fechaProgramada: r.fechaProgramada ? new Date(r.fechaProgramada) : null,
      inicioReal: r.inicioReal ? new Date(r.inicioReal) : null,
      finReal: r.finReal ? new Date(r.finReal) : null,
      inicioLat: r.inicioLat ?? null,
      inicioLng: r.inicioLng ?? null,
      inicioPrecisionM: r.inicioPrecisionM ?? null,
      finLat: r.finLat ?? null,
      finLng: r.finLng ?? null,
      finPrecisionM: r.finPrecisionM ?? null,
      valorCotizado: r.valorCotizado,
      descuentoValor: r.descuentoValor,
      cuponCodigo: r.cuponCodigo,
      metodoPagoAcordado: r.metodoPagoAcordado,
      estadoPago: r.estadoPago,
      valorPagado: r.valorPagado,
      observaciones: r.observaciones,
      observacionFinal: r.observacionFinal,
      notaPago: r.notaPago ?? null,
      proximaVisita: r.proximaVisita ? new Date(r.proximaVisita) : null,
    };

    await prisma.ordenServicio.upsert({
      where: { publicId: r.id },
      create: {
        publicId: r.id,
        numero: r.numero,
        ...datos,
        createdAt: new Date(r.createdAt),
      },
      update: datos,
    });
  }

  async buscarPorId(id: string): Promise<OrdenServicio | null> {
    if (!esUuidValido(id)) return null;
    const fila = await prisma.ordenServicio.findFirst({
      where: { publicId: id, deletedAt: null },
      include: INCLUDE_RELACIONES,
    });
    return fila ? OrdenServicio.restaurar(aOrdenRecord(fila)) : null;
  }

  async siguienteNumero(): Promise<number> {
    const agg = await prisma.ordenServicio.aggregate({ _max: { numero: true } });
    return Math.max(1000, agg._max.numero ?? 1000) + 1;
  }
}

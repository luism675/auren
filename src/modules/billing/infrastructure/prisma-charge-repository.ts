import { prisma } from "@/shared/infrastructure/prisma/client";
import {
  Cobro,
  type EstadoCajaDominio,
  type EstadoOrdenDominio,
  type MetodoPagoDominio,
} from "../domain/charge";
import type { CobroRepository } from "../domain/charge-repository";

const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

function esUuidValido(valor: string): boolean {
  return UUID_REGEX.test(valor);
}

const INCLUDE_ORDEN = {
  cliente: { select: { tipo: true, nombre: true, apellido: true, telefono: true } },
  servicio: { select: { nombre: true } },
  cobro: true,
} as const;

interface FilaCobroPrisma {
  publicId: string;
  valor: { toNumber(): number };
  valorPagado: { toNumber(): number };
  metodo: string | null;
  estado: string;
  referencia: string | null;
  numeroFactura: string | null;
  pagadoEn: Date | null;
}

interface FilaOrdenConCobro {
  publicId: string;
  numero: number;
  estado: string;
  fechaProgramada: Date | null;
  valorCotizado: { toNumber(): number } | null;
  descuentoValor: { toNumber(): number };
  metodoPagoAcordado: string | null;
  estadoPago: string;
  valorPagado: { toNumber(): number };
  createdAt: Date;
  cliente: { tipo: string; nombre: string; apellido: string | null; telefono: string };
  servicio: { nombre: string };
  cobro: FilaCobroPrisma | null;
}

function nombreCliente(c: FilaOrdenConCobro["cliente"]): string {
  return c.tipo === "PERSONA" ? `${c.nombre} ${c.apellido ?? ""}`.trim() : c.nombre;
}

function desdeOrdenConCobro(orden: FilaOrdenConCobro): Cobro | null {
  const cliente = nombreCliente(orden.cliente);
  const fechaServicio = orden.fechaProgramada ? orden.fechaProgramada.toISOString() : null;

  if (orden.cobro) {
    const cobro = orden.cobro;
    return Cobro.restaurar({
      id: cobro.publicId,
      cobroId: cobro.publicId,
      ordenId: orden.publicId,
      ordenNumero: orden.numero,
      ordenEstado: orden.estado as EstadoOrdenDominio,
      estadoCaja: cobro.estado as EstadoCajaDominio,
      clienteNombre: cliente,
      clienteTelefono: orden.cliente.telefono,
      servicioNombre: orden.servicio.nombre,
      fechaServicio,
      valor: cobro.valor.toNumber(),
      valorPagado: cobro.valorPagado.toNumber(),
      metodo: (cobro.metodo as MetodoPagoDominio | null) ?? null,
      referencia: cobro.referencia,
      numeroFactura: cobro.numeroFactura,
      pagadoEn: cobro.pagadoEn ? cobro.pagadoEn.toISOString() : null,
    });
  }

  if (orden.valorCotizado === null) return null;
  const totalFinal = Math.max(
    0,
    orden.valorCotizado.toNumber() - orden.descuentoValor.toNumber(),
  );
  if (totalFinal <= 0) return null;

  const tieneAbonoInicial =
    orden.estadoPago === "PAGADO" || orden.estadoPago === "PARCIAL";
  const valorPagado = tieneAbonoInicial
    ? Math.min(totalFinal, orden.valorPagado.toNumber())
    : 0;

  return Cobro.restaurar({
    id: orden.publicId,
    cobroId: null,
    ordenId: orden.publicId,
    ordenNumero: orden.numero,
    ordenEstado: orden.estado as EstadoOrdenDominio,
    estadoCaja: tieneAbonoInicial ? (orden.estadoPago as EstadoCajaDominio) : "COTIZADO",
    clienteNombre: cliente,
    clienteTelefono: orden.cliente.telefono,
    servicioNombre: orden.servicio.nombre,
    fechaServicio,
    valor: totalFinal,
    valorPagado,
    metodo: (orden.metodoPagoAcordado as MetodoPagoDominio | null) ?? null,
    referencia: null,
    numeroFactura: null,
    pagadoEn: tieneAbonoInicial ? orden.createdAt.toISOString() : null,
  });
}

/** Adaptador de persistencia de cobros y movimientos de caja en PostgreSQL vía Prisma. */
export class PrismaCobroRepository implements CobroRepository {
  async guardar(cobro: Cobro): Promise<void> {
    const d = cobro.toDto();
    if (d.estadoCaja === "COTIZADO") return;
    if (!esUuidValido(d.ordenId)) {
      throw new Error("Identificador de orden inválido al guardar cobro");
    }

    const orden = await prisma.ordenServicio.findUnique({
      where: { publicId: d.ordenId },
      select: { id: true },
    });
    if (!orden) {
      throw new Error("Orden asociada al cobro no encontrada");
    }

    const datos = {
      valor: d.valor,
      valorPagado: d.valorPagado,
      metodo: d.metodo,
      estado: d.estadoCaja,
      referencia: d.referencia,
      numeroFactura: d.numeroFactura,
      pagadoEn: d.pagadoEn ? new Date(d.pagadoEn) : null,
    };

    await prisma.cobro.upsert({
      where: { ordenId: orden.id },
      create: {
        publicId: d.cobroId ?? d.id,
        ordenId: orden.id,
        ...datos,
      },
      update: datos,
    });
  }

  async buscarPorIdentificador(id: string): Promise<Cobro | null> {
    if (!esUuidValido(id)) return null;

    const porCobro = await prisma.cobro.findUnique({
      where: { publicId: id },
      include: { orden: { include: INCLUDE_ORDEN } },
    });
    if (porCobro) return desdeOrdenConCobro(porCobro.orden);

    const porOrden = await prisma.ordenServicio.findFirst({
      where: { publicId: id, deletedAt: null },
      include: INCLUDE_ORDEN,
    });
    return porOrden ? desdeOrdenConCobro(porOrden) : null;
  }

  async buscarPorOrdenId(ordenId: string): Promise<Cobro | null> {
    if (!esUuidValido(ordenId)) return null;
    const fila = await prisma.cobro.findFirst({
      where: { orden: { publicId: ordenId } },
      include: { orden: { include: INCLUDE_ORDEN } },
    });
    return fila ? desdeOrdenConCobro(fila.orden) : null;
  }

  async listarTodos(): Promise<Cobro[]> {
    const ordenes = await prisma.ordenServicio.findMany({
      where: { deletedAt: null, estado: { not: "CANCELADA" } },
      include: INCLUDE_ORDEN,
      orderBy: { numero: "desc" },
    });
    return ordenes
      .map(desdeOrdenConCobro)
      .filter((c): c is Cobro => c !== null);
  }
}

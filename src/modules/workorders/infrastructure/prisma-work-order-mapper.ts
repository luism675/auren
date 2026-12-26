import type {
  EstadoOrdenDominio,
  EstadoPagoOrdenDominio,
  MetodoPagoOrdenDominio,
} from "../domain/order-status";
import type { OrdenRecord } from "../domain/work-order";

/** Columnas de `ordenes_servicio` con los identificadores públicos de sus relaciones. */
export interface FilaOrdenPrisma {
  publicId: string;
  numero: number;
  estado: string;
  fechaProgramada: Date | null;
  inicioReal: Date | null;
  finReal: Date | null;
  inicioLat: number | null;
  inicioLng: number | null;
  inicioPrecisionM: number | null;
  finLat: number | null;
  finLng: number | null;
  finPrecisionM: number | null;
  valorCotizado: { toNumber(): number } | null;
  descuentoValor: { toNumber(): number };
  cuponCodigo: string | null;
  metodoPagoAcordado: string | null;
  estadoPago: string;
  valorPagado: { toNumber(): number };
  observaciones: string | null;
  observacionFinal: string | null;
  notaPago: string | null;
  proximaVisita: Date | null;
  solicitadaPorCliente: boolean;
  createdAt: Date;
  cliente: { publicId: string };
  sede: { publicId: string };
  servicio: { publicId: string };
  tecnico: { publicId: string } | null;
  ordenOrigen: { publicId: string } | null;
}

/** Convierte una fila de la base de datos en el registro del dominio. */
export function aOrdenRecord(fila: FilaOrdenPrisma): OrdenRecord {
  return {
    id: fila.publicId,
    numero: fila.numero,
    clienteId: fila.cliente.publicId,
    sedeId: fila.sede.publicId,
    servicioId: fila.servicio.publicId,
    tecnicoId: fila.tecnico?.publicId ?? null,
    estado: fila.estado as EstadoOrdenDominio,
    fechaProgramada: fila.fechaProgramada ? fila.fechaProgramada.toISOString() : null,
    inicioReal: fila.inicioReal ? fila.inicioReal.toISOString() : null,
    finReal: fila.finReal ? fila.finReal.toISOString() : null,
    inicioLat: fila.inicioLat ?? null,
    inicioLng: fila.inicioLng ?? null,
    inicioPrecisionM: fila.inicioPrecisionM ?? null,
    finLat: fila.finLat ?? null,
    finLng: fila.finLng ?? null,
    finPrecisionM: fila.finPrecisionM ?? null,
    valorCotizado: fila.valorCotizado ? fila.valorCotizado.toNumber() : null,
    descuentoValor: fila.descuentoValor.toNumber(),
    cuponCodigo: fila.cuponCodigo,
    metodoPagoAcordado: (fila.metodoPagoAcordado as MetodoPagoOrdenDominio | null) ?? null,
    estadoPago: fila.estadoPago as EstadoPagoOrdenDominio,
    valorPagado: fila.valorPagado.toNumber(),
    observaciones: fila.observaciones,
    observacionFinal: fila.observacionFinal,
    notaPago: fila.notaPago ?? null,
    proximaVisita: fila.proximaVisita ? fila.proximaVisita.toISOString() : null,
    ordenOrigenId: fila.ordenOrigen?.publicId ?? null,
    solicitadaPorCliente: fila.solicitadaPorCliente,
    createdAt: fila.createdAt.toISOString(),
  };
}

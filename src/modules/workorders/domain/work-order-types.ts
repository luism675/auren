import { ValidationError } from "@/shared/domain/errors";
import type {
  EstadoInicialOrdenDominio,
  EstadoOrdenDominio,
  EstadoPagoOrdenDominio,
  MetodoPagoOrdenDominio,
} from "./order-status";

export interface UbicacionCampo {
  lat: number;
  lng: number;
  precisionM?: number | null;
}

export interface OrdenRecord {
  id: string;
  numero: number;
  clienteId: string;
  sedeId: string;
  servicioId: string;
  tecnicoId: string | null;
  estado: EstadoOrdenDominio;
  fechaProgramada: string | null;
  inicioReal?: string | null;
  finReal?: string | null;
  inicioLat?: number | null;
  inicioLng?: number | null;
  inicioPrecisionM?: number | null;
  finLat?: number | null;
  finLng?: number | null;
  finPrecisionM?: number | null;
  valorCotizado: number | null;
  descuentoValor: number;
  cuponCodigo: string | null;
  metodoPagoAcordado: MetodoPagoOrdenDominio | null;
  estadoPago: EstadoPagoOrdenDominio;
  valorPagado: number;
  observaciones: string | null;
  observacionFinal: string | null;
  notaPago?: string | null;
  proximaVisita: string | null;
  ordenOrigenId?: string | null;
  /** La pidió el cliente desde el portal, no la agendó el equipo. */
  solicitadaPorCliente?: boolean;
  createdAt: string;
}

export interface CrearOrdenProps {
  id: string;
  numero: number;
  clienteId: string;
  sedeId: string;
  servicioId: string;
  tecnicoId: string | null;
  estadoInicial?: EstadoInicialOrdenDominio;
  fechaProgramada: Date | null;
  valorCotizado: number | null;
  descuentoValor?: number;
  cuponCodigo?: string | null;
  metodoPagoAcordado?: MetodoPagoOrdenDominio | null;
  estadoPago?: EstadoPagoOrdenDominio;
  valorPagado?: number | null;
  observaciones: string | null;
  frecuenciaRefuerzoDias: number | null;
  ordenOrigenId?: string | null;
  ahora: Date;
}

export interface ActualizarOrdenProps {
  tecnicoId?: string | null;
  fechaProgramada?: Date | null;
  valorCotizado?: number | null;
  descuentoValor?: number;
  cuponCodigo?: string | null;
  metodoPagoAcordado?: MetodoPagoOrdenDominio | null;
  estadoPago?: EstadoPagoOrdenDominio;
  valorPagado?: number | null;
  observaciones?: string | null;
  frecuenciaRefuerzoDias?: number | null;
}

/** Valida cotización, descuento y abono inicial en pesos enteros COP. */
export function validarMontosOrden(params: {
  valorCotizado: number | null;
  descuentoValor?: number;
  valorPagado?: number | null;
}): {
  valorCotizado: number | null;
  descuentoValor: number;
  totalFinal: number | null;
  valorPagadoEntrada: number;
} {
  if (params.valorCotizado !== null && params.valorCotizado < 0) {
    throw new ValidationError("El valor cotizado no puede ser negativo");
  }

  const valorCotizado = params.valorCotizado !== null ? Math.round(params.valorCotizado) : null;
  const descuentoValor = Math.round(params.descuentoValor ?? 0);
  if (descuentoValor < 0) {
    throw new ValidationError("El descuento no puede ser negativo");
  }
  if (descuentoValor > 0 && valorCotizado === null) {
    throw new ValidationError("Ingresa un valor cotizado para aplicar un descuento");
  }
  if (valorCotizado !== null && descuentoValor > valorCotizado) {
    throw new ValidationError("El descuento no puede superar el valor cotizado");
  }

  const totalFinal = valorCotizado !== null ? valorCotizado - descuentoValor : null;
  const valorPagadoEntrada = Math.round(params.valorPagado ?? 0);
  if (valorPagadoEntrada < 0) {
    throw new ValidationError("El valor pagado no puede ser negativo");
  }

  return { valorCotizado, descuentoValor, totalFinal, valorPagadoEntrada };
}

/** Valida consistencia entre estado de pago, método acordado, total final y abono. */
export function normalizarPagoInicial(params: {
  totalFinal: number | null;
  estadoPago: EstadoPagoOrdenDominio;
  metodoPagoAcordado: MetodoPagoOrdenDominio | null;
  valorPagadoEntrada: number;
}): number {
  const { totalFinal, estadoPago, metodoPagoAcordado, valorPagadoEntrada } = params;
  if (estadoPago === "PENDIENTE") {
    return 0;
  }
  if (totalFinal === null || totalFinal <= 0) {
    throw new ValidationError(
      estadoPago === "PAGADO"
        ? "Ingresa un valor cotizado mayor a 0 para marcar la cita como pagada"
        : "Ingresa un valor cotizado mayor a 0 para registrar un abono",
    );
  }
  if (!metodoPagoAcordado) {
    throw new ValidationError(
      estadoPago === "PAGADO"
        ? "Selecciona el método de pago para marcar la cita como pagada"
        : "Selecciona el método de pago para registrar un abono",
    );
  }
  if (estadoPago === "PAGADO") {
    return totalFinal;
  }
  if (valorPagadoEntrada <= 0 || valorPagadoEntrada >= totalFinal) {
    throw new ValidationError("El abono debe ser mayor a 0 y menor al total final");
  }
  return valorPagadoEntrada;
}

/** Normaliza un registro reconstituido asegurando valores nulos por defecto. */
export function normalizarOrdenRecord(record: OrdenRecord): OrdenRecord {
  return {
    ...record,
    inicioReal: record.inicioReal ?? null,
    finReal: record.finReal ?? null,
    inicioLat: record.inicioLat ?? null,
    inicioLng: record.inicioLng ?? null,
    inicioPrecisionM: record.inicioPrecisionM ?? null,
    finLat: record.finLat ?? null,
    finLng: record.finLng ?? null,
    finPrecisionM: record.finPrecisionM ?? null,
    notaPago: record.notaPago ?? null,
    ordenOrigenId: record.ordenOrigenId ?? null,
    solicitadaPorCliente: record.solicitadaPorCliente ?? false,
  };
}

/** Construye el registro base para una solicitud creada desde el portal de clientes. */
export function crearOrdenPortalRecord(input: {
  id: string;
  numero: number;
  clienteId: string;
  sedeId: string;
  servicioId: string;
  fechaPreferida: Date | null;
  valorCotizado: number | null;
  notas: string;
  ordenOrigenId: string | null;
  ahora: Date;
}): OrdenRecord {
  const notasLimpias = input.notas.trim();
  const observaciones = notasLimpias
    ? `Solicitada desde el portal: ${notasLimpias}`
    : "Solicitada desde el portal";

  return {
    id: input.id,
    numero: input.numero,
    clienteId: input.clienteId,
    sedeId: input.sedeId,
    servicioId: input.servicioId,
    tecnicoId: null,
    estado: "POR_CONFIRMAR",
    fechaProgramada: input.fechaPreferida ? input.fechaPreferida.toISOString() : null,
    inicioReal: null,
    finReal: null,
    inicioLat: null,
    inicioLng: null,
    inicioPrecisionM: null,
    finLat: null,
    finLng: null,
    finPrecisionM: null,
    valorCotizado: input.valorCotizado,
    descuentoValor: 0,
    cuponCodigo: null,
    metodoPagoAcordado: null,
    estadoPago: "PENDIENTE",
    valorPagado: 0,
    observaciones,
    observacionFinal: null,
    notaPago: null,
    proximaVisita: null,
    ordenOrigenId: input.ordenOrigenId,
    solicitadaPorCliente: true,
    createdAt: input.ahora.toISOString(),
  };
}

import { sumarDias } from "@/shared/domain/bogota-date";
import { ValidationError } from "@/shared/domain/errors";
import {
  assertTransicionValida,
  type EstadoInicialOrdenDominio,
  type EstadoOrdenDominio,
  type EstadoPagoOrdenDominio,
  type MetodoPagoOrdenDominio,
} from "./order-status";

export interface OrdenRecord {
  id: string;
  numero: number;
  clienteId: string;
  sedeId: string;
  servicioId: string;
  tecnicoId: string | null;
  estado: EstadoOrdenDominio;
  fechaProgramada: string | null;
  valorCotizado: number | null;
  descuentoValor: number;
  cuponCodigo: string | null;
  metodoPagoAcordado: MetodoPagoOrdenDominio | null;
  estadoPago: EstadoPagoOrdenDominio;
  valorPagado: number;
  observaciones: string | null;
  observacionFinal: string | null;
  proximaVisita: string | null;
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
  ahora: Date;
}

function normalizarPagoInicial(params: {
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

/** Agregado de orden de servicio y su máquina de estados. */
export class OrdenServicio {
  private constructor(private readonly props: OrdenRecord) {}

  static crear(input: CrearOrdenProps): OrdenServicio {
    if (input.valorCotizado !== null && input.valorCotizado < 0) {
      throw new ValidationError("El valor cotizado no puede ser negativo");
    }

    const valorCotizado = input.valorCotizado !== null ? Math.round(input.valorCotizado) : null;
    const descuentoValor = Math.round(input.descuentoValor ?? 0);
    if (descuentoValor < 0) {
      throw new ValidationError("El descuento no puede ser negativo");
    }
    if (descuentoValor > 0 && valorCotizado === null) {
      throw new ValidationError("Ingresa un valor cotizado para aplicar un descuento");
    }
    if (valorCotizado !== null && descuentoValor > valorCotizado) {
      throw new ValidationError("El descuento no puede superar el valor cotizado");
    }

    const fechaIso = input.fechaProgramada ? input.fechaProgramada.toISOString() : null;
    const estado: EstadoInicialOrdenDominio =
      input.estadoInicial ?? (fechaIso ? "CONFIRMADA" : "POR_CONFIRMAR");
    if (estado === "CONFIRMADA" && !fechaIso) {
      throw new ValidationError("Para confirmar la cita debes indicar fecha y hora programada");
    }

    const totalFinal = valorCotizado !== null ? valorCotizado - descuentoValor : null;
    const metodoPagoAcordado = input.metodoPagoAcordado ?? null;
    const estadoPago: EstadoPagoOrdenDominio = input.estadoPago ?? "PENDIENTE";
    const valorPagadoEntrada = Math.round(input.valorPagado ?? 0);
    if (valorPagadoEntrada < 0) {
      throw new ValidationError("El valor pagado no puede ser negativo");
    }

    const valorPagado = normalizarPagoInicial({
      totalFinal,
      estadoPago,
      metodoPagoAcordado,
      valorPagadoEntrada,
    });

    const cuponLimpio = input.cuponCodigo?.trim().toUpperCase() || null;
    const proximaVisita =
      input.fechaProgramada && input.frecuenciaRefuerzoDias
        ? sumarDias(input.fechaProgramada, input.frecuenciaRefuerzoDias).toISOString()
        : null;

    return new OrdenServicio({
      id: input.id,
      numero: input.numero,
      clienteId: input.clienteId,
      sedeId: input.sedeId,
      servicioId: input.servicioId,
      tecnicoId: input.tecnicoId,
      estado,
      fechaProgramada: fechaIso,
      valorCotizado,
      descuentoValor,
      cuponCodigo: cuponLimpio,
      metodoPagoAcordado,
      estadoPago,
      valorPagado,
      observaciones: input.observaciones?.trim() || null,
      observacionFinal: null,
      proximaVisita,
      createdAt: input.ahora.toISOString(),
    });
  }

  static crearDesdePortal(input: {
    id: string;
    numero: number;
    clienteId: string;
    sedeId: string;
    servicioId: string;
    fechaPreferida: Date | null;
    valorCotizado: number | null;
    notas: string;
    ahora: Date;
  }): OrdenServicio {
    const notasLimpias = input.notas.trim();
    const observaciones = notasLimpias
      ? `Solicitada desde el portal: ${notasLimpias}`
      : "Solicitada desde el portal";

    return new OrdenServicio({
      id: input.id,
      numero: input.numero,
      clienteId: input.clienteId,
      sedeId: input.sedeId,
      servicioId: input.servicioId,
      tecnicoId: null,
      estado: "POR_CONFIRMAR",
      fechaProgramada: input.fechaPreferida ? input.fechaPreferida.toISOString() : null,
      valorCotizado: input.valorCotizado,
      descuentoValor: 0,
      cuponCodigo: null,
      metodoPagoAcordado: null,
      estadoPago: "PENDIENTE",
      valorPagado: 0,
      observaciones,
      observacionFinal: null,
      proximaVisita: null,
      createdAt: input.ahora.toISOString(),
    });
  }

  static restaurar(record: OrdenRecord): OrdenServicio {
    return new OrdenServicio({ ...record });
  }

  get id(): string {
    return this.props.id;
  }

  get numero(): number {
    return this.props.numero;
  }

  get estado(): EstadoOrdenDominio {
    return this.props.estado;
  }

  get tecnicoId(): string | null {
    return this.props.tecnicoId;
  }

  get clienteId(): string {
    return this.props.clienteId;
  }

  get proximaVisita(): string | null {
    return this.props.proximaVisita;
  }

  get totalFinal(): number | null {
    if (this.props.valorCotizado === null) return null;
    return Math.max(0, this.props.valorCotizado - this.props.descuentoValor);
  }

  get saldoPendiente(): number | null {
    const total = this.totalFinal;
    if (total === null) return null;
    return Math.max(0, total - this.props.valorPagado);
  }

  perteneceATecnico(tecnicoId: string): boolean {
    return this.props.tecnicoId === tecnicoId;
  }

  asignarTecnico(tecnicoId: string): void {
    if (this.props.estado === "COMPLETADA" || this.props.estado === "CANCELADA") {
      throw new ValidationError("No puedes asignar técnico a una orden cerrada");
    }
    this.props.tecnicoId = tecnicoId;
  }

  programar(fecha: Date): void {
    assertTransicionValida(this.props.estado, "CONFIRMADA");
    this.props.estado = "CONFIRMADA";
    this.props.fechaProgramada = fecha.toISOString();
  }

  reprogramar(fecha: Date): void {
    assertTransicionValida(this.props.estado, "REPROGRAMADA");
    this.props.estado = "REPROGRAMADA";
    this.props.fechaProgramada = fecha.toISOString();
  }

  iniciar(): void {
    assertTransicionValida(this.props.estado, "EN_EJECUCION");
    if (!this.props.tecnicoId) {
      throw new ValidationError("Debes asignar un técnico antes de iniciar la orden");
    }
    this.props.estado = "EN_EJECUCION";
  }

  finalizar(observacionFinal: string | null, frecuenciaRefuerzoDias: number | null, ahora: Date): void {
    assertTransicionValida(this.props.estado, "COMPLETADA");
    this.props.estado = "COMPLETADA";
    this.props.observacionFinal = observacionFinal?.trim() || null;
    if (frecuenciaRefuerzoDias) {
      this.props.proximaVisita = sumarDias(ahora, frecuenciaRefuerzoDias).toISOString();
    }
  }

  cancelar(): void {
    assertTransicionValida(this.props.estado, "CANCELADA");
    this.props.estado = "CANCELADA";
  }

  toRecord(): OrdenRecord {
    return { ...this.props };
  }
}

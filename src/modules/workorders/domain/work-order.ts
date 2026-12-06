import { sumarDias } from "@/shared/domain/bogota-date";
import { ValidationError } from "@/shared/domain/errors";
import {
  assertTransicionValida,
  type EstadoInicialOrdenDominio,
  type EstadoOrdenDominio,
  type EstadoPagoOrdenDominio,
} from "./order-status";
import {
  normalizarPagoInicial,
  validarMontosOrden,
  type ActualizarOrdenProps,
  type CrearOrdenProps,
  type OrdenRecord,
} from "./work-order-types";

export {
  normalizarPagoInicial,
  validarMontosOrden,
  type ActualizarOrdenProps,
  type CrearOrdenProps,
  type OrdenRecord,
} from "./work-order-types";

/** Agregado de orden de servicio y su máquina de estados. */
export class OrdenServicio {
  private constructor(private readonly props: OrdenRecord) {}

  static crear(input: CrearOrdenProps): OrdenServicio {
    const { valorCotizado, descuentoValor, totalFinal, valorPagadoEntrada } = validarMontosOrden({
      valorCotizado: input.valorCotizado,
      descuentoValor: input.descuentoValor,
      valorPagado: input.valorPagado,
    });

    const fechaIso = input.fechaProgramada ? input.fechaProgramada.toISOString() : null;
    const estado: EstadoInicialOrdenDominio =
      input.estadoInicial ?? (fechaIso ? "CONFIRMADA" : "POR_CONFIRMAR");
    if (estado === "CONFIRMADA" && !fechaIso) {
      throw new ValidationError("Para confirmar la cita debes indicar fecha y hora programada");
    }

    const metodoPagoAcordado = input.metodoPagoAcordado ?? null;
    const estadoPago: EstadoPagoOrdenDominio = input.estadoPago ?? "PENDIENTE";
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
      inicioReal: null,
      finReal: null,
      valorCotizado,
      descuentoValor,
      cuponCodigo: cuponLimpio,
      metodoPagoAcordado,
      estadoPago,
      valorPagado,
      observaciones: input.observaciones?.trim() || null,
      observacionFinal: null,
      proximaVisita,
      ordenOrigenId: input.ordenOrigenId ?? null,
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
      inicioReal: null,
      finReal: null,
      valorCotizado: input.valorCotizado,
      descuentoValor: 0,
      cuponCodigo: null,
      metodoPagoAcordado: null,
      estadoPago: "PENDIENTE",
      valorPagado: 0,
      observaciones,
      observacionFinal: null,
      proximaVisita: null,
      ordenOrigenId: null,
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

  get servicioId(): string {
    return this.props.servicioId;
  }

  get observacionFinal(): string | null {
    return this.props.observacionFinal;
  }

  get valorCotizado(): number | null {
    return this.props.valorCotizado;
  }

  get proximaVisita(): string | null {
    return this.props.proximaVisita;
  }

  get ordenOrigenId(): string | null {
    return this.props.ordenOrigenId ?? null;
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

  private assertAbierta(mensaje: string): void {
    if (this.props.estado === "COMPLETADA" || this.props.estado === "CANCELADA") {
      throw new ValidationError(mensaje);
    }
  }

  asignarTecnico(tecnicoId: string | null): void {
    this.assertAbierta("No puedes asignar técnico a una orden cerrada");
    if (this.props.estado === "EN_EJECUCION" && !tecnicoId) {
      throw new ValidationError("Una orden en ejecución debe tener un técnico asignado");
    }
    this.props.tecnicoId = tecnicoId;
  }

  actualizarDatos(input: ActualizarOrdenProps): void {
    this.assertAbierta("No puedes editar una orden cerrada");

    const tecnicoId = input.tecnicoId !== undefined ? input.tecnicoId : this.props.tecnicoId;
    if (this.props.estado === "EN_EJECUCION" && !tecnicoId) {
      throw new ValidationError("Una orden en ejecución debe tener un técnico asignado");
    }

    const fechaProgramada =
      input.fechaProgramada !== undefined
        ? input.fechaProgramada
        : this.props.fechaProgramada
          ? new Date(this.props.fechaProgramada)
          : null;

    if (
      (this.props.estado === "CONFIRMADA" || this.props.estado === "REPROGRAMADA") &&
      !fechaProgramada
    ) {
      throw new ValidationError("Para mantener la cita confirmada o reprogramada debes indicar fecha y hora");
    }

    const { valorCotizado, descuentoValor, totalFinal, valorPagadoEntrada } = validarMontosOrden({
      valorCotizado:
        input.valorCotizado !== undefined ? input.valorCotizado : this.props.valorCotizado,
      descuentoValor:
        input.descuentoValor !== undefined ? input.descuentoValor : this.props.descuentoValor,
      valorPagado: input.valorPagado !== undefined ? input.valorPagado : this.props.valorPagado,
    });

    const estadoPago = input.estadoPago !== undefined ? input.estadoPago : this.props.estadoPago;
    const metodoPagoAcordado =
      input.metodoPagoAcordado !== undefined
        ? input.metodoPagoAcordado
        : this.props.metodoPagoAcordado;

    const valorPagado = normalizarPagoInicial({
      totalFinal,
      estadoPago,
      metodoPagoAcordado,
      valorPagadoEntrada,
    });

    this.props.tecnicoId = tecnicoId;
    this.props.fechaProgramada = fechaProgramada ? fechaProgramada.toISOString() : null;
    this.props.valorCotizado = valorCotizado;
    this.props.descuentoValor = descuentoValor;
    if (input.cuponCodigo !== undefined) {
      this.props.cuponCodigo = input.cuponCodigo?.trim().toUpperCase() || null;
    }
    this.props.metodoPagoAcordado = metodoPagoAcordado;
    this.props.estadoPago = estadoPago;
    this.props.valorPagado = valorPagado;
    if (input.observaciones !== undefined) {
      this.props.observaciones = input.observaciones?.trim() || null;
    }

    if (input.fechaProgramada !== undefined || input.frecuenciaRefuerzoDias !== undefined) {
      this.props.proximaVisita =
        fechaProgramada && input.frecuenciaRefuerzoDias
          ? sumarDias(fechaProgramada, input.frecuenciaRefuerzoDias).toISOString()
          : !fechaProgramada || input.frecuenciaRefuerzoDias === null
            ? null
            : this.props.proximaVisita;
    }
  }

  programar(fecha: Date, frecuenciaRefuerzoDias?: number | null): void {
    assertTransicionValida(this.props.estado, "CONFIRMADA");
    this.props.estado = "CONFIRMADA";
    this.props.fechaProgramada = fecha.toISOString();
    if (frecuenciaRefuerzoDias) {
      this.props.proximaVisita = sumarDias(fecha, frecuenciaRefuerzoDias).toISOString();
    }
  }

  reprogramar(fecha: Date, frecuenciaRefuerzoDias?: number | null): void {
    assertTransicionValida(this.props.estado, "REPROGRAMADA");
    this.props.estado = "REPROGRAMADA";
    this.props.fechaProgramada = fecha.toISOString();
    if (frecuenciaRefuerzoDias) {
      this.props.proximaVisita = sumarDias(fecha, frecuenciaRefuerzoDias).toISOString();
    }
  }

  iniciar(ahora?: Date): void {
    assertTransicionValida(this.props.estado, "EN_EJECUCION");
    if (!this.props.tecnicoId) {
      throw new ValidationError("Debes asignar un técnico antes de iniciar la orden");
    }
    this.props.estado = "EN_EJECUCION";
    this.props.inicioReal = (ahora ?? new Date()).toISOString();
  }

  finalizar(observacionFinal: string | null, frecuenciaRefuerzoDias: number | null, ahora: Date): void {
    assertTransicionValida(this.props.estado, "COMPLETADA");
    this.props.estado = "COMPLETADA";
    this.props.finReal = ahora.toISOString();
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

import { ConflictError, ValidationError } from "@/shared/domain/errors";

export type MetodoPagoDominio = "EFECTIVO" | "TRANSFERENCIA" | "TARJETA" | "OTRO";
export type EstadoCajaDominio = "PAGADO" | "PARCIAL" | "PENDIENTE" | "COTIZADO";
export type EstadoOrdenDominio =
  | "POR_CONFIRMAR"
  | "CONFIRMADA"
  | "EN_EJECUCION"
  | "COMPLETADA"
  | "REPROGRAMADA"
  | "CANCELADA";

export interface CobroSnapshot {
  id: string;
  cobroId: string | null;
  ordenId: string;
  ordenNumero: number;
  ordenEstado: EstadoOrdenDominio;
  estadoCaja: EstadoCajaDominio;
  clienteNombre: string;
  clienteTelefono: string;
  servicioNombre: string;
  fechaServicio: string | null;
  valor: number;
  valorPagado: number;
  metodo: MetodoPagoDominio | null;
  referencia: string | null;
  numeroFactura: string | null;
  pagadoEn: string | null;
}

/** Agregado de cobro y movimiento de caja por orden de servicio. */
export class Cobro {
  private constructor(private readonly props: CobroSnapshot) {}

  static crearPendiente(input: {
    id: string;
    ordenId: string;
    ordenNumero: number;
    clienteNombre: string;
    clienteTelefono: string;
    servicioNombre: string;
    fechaServicio: string | null;
    valor: number;
  }): Cobro {
    if (input.valor < 0) {
      throw new ValidationError("El valor del cobro no puede ser negativo");
    }

    return new Cobro({
      id: input.id,
      cobroId: input.id,
      ordenId: input.ordenId,
      ordenNumero: input.ordenNumero,
      ordenEstado: "COMPLETADA",
      estadoCaja: "PENDIENTE",
      clienteNombre: input.clienteNombre,
      clienteTelefono: input.clienteTelefono,
      servicioNombre: input.servicioNombre,
      fechaServicio: input.fechaServicio,
      valor: input.valor,
      valorPagado: 0,
      metodo: null,
      referencia: null,
      numeroFactura: null,
      pagadoEn: null,
    });
  }

  static restaurar(snapshot: CobroSnapshot): Cobro {
    return new Cobro({ ...snapshot });
  }

  get id(): string {
    return this.props.id;
  }

  get ordenId(): string {
    return this.props.ordenId;
  }

  get estadoCaja(): EstadoCajaDominio {
    return this.props.estadoCaja;
  }

  get valor(): number {
    return this.props.valor;
  }

  get valorPagado(): number {
    return this.props.valorPagado;
  }

  get saldoPendiente(): number {
    return Math.max(0, this.props.valor - this.props.valorPagado);
  }

  registrarPago(input: {
    monto?: number;
    metodo: MetodoPagoDominio;
    referencia: string;
    numeroFactura: string;
    pagadoEn: Date;
  }): void {
    if (this.props.estadoCaja === "COTIZADO") {
      throw new ValidationError("Solo puedes registrar pagos de servicios completados por cobrar");
    }
    if (this.props.estadoCaja === "PAGADO") {
      throw new ConflictError("Este cobro ya fue registrado como pagado");
    }

    const saldo = this.saldoPendiente;
    const abono = input.monto !== undefined ? Math.round(input.monto) : saldo;
    if (abono <= 0 || abono > saldo) {
      throw new ValidationError("El monto del pago debe ser mayor a 0 y no superar el saldo pendiente");
    }

    const nuevoPagado = this.props.valorPagado + abono;
    this.props.valorPagado = nuevoPagado;
    this.props.estadoCaja = nuevoPagado >= this.props.valor ? "PAGADO" : "PARCIAL";
    this.props.metodo = input.metodo;
    this.props.referencia = input.referencia.trim() || this.props.referencia;
    this.props.numeroFactura = input.numeroFactura.trim() || this.props.numeroFactura;
    this.props.pagadoEn = input.pagadoEn.toISOString();
  }

  actualizarNumeroFactura(numeroFactura: string): void {
    if (this.props.estadoCaja === "COTIZADO") {
      throw new ValidationError("Aún no existe un cobro emitido para asignar factura");
    }
    const limpio = numeroFactura.trim();
    if (!limpio) {
      throw new ValidationError("Ingresa el número de factura");
    }
    this.props.numeroFactura = limpio;
  }

  toDto(): CobroSnapshot {
    return { ...this.props };
  }
}

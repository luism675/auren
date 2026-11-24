import { ConflictError, ValidationError } from "@/shared/domain/errors";

export type MetodoPagoDominio = "EFECTIVO" | "TRANSFERENCIA" | "TARJETA" | "OTRO";
export type EstadoCajaDominio = "PAGADO" | "PENDIENTE" | "COTIZADO";
export type EstadoOrdenDominio =
  | "NUEVO"
  | "PROGRAMADO"
  | "EN_PROCESO"
  | "FINALIZADO"
  | "CANCELADO"
  | "REPROGRAMADO";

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
      ordenEstado: "FINALIZADO",
      estadoCaja: "PENDIENTE",
      clienteNombre: input.clienteNombre,
      clienteTelefono: input.clienteTelefono,
      servicioNombre: input.servicioNombre,
      fechaServicio: input.fechaServicio,
      valor: input.valor,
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

  registrarPago(input: {
    metodo: MetodoPagoDominio;
    referencia: string;
    numeroFactura: string;
    pagadoEn: Date;
  }): void {
    if (this.props.estadoCaja === "COTIZADO") {
      throw new ValidationError("Solo puedes registrar pagos de servicios finalizados por cobrar");
    }
    if (this.props.estadoCaja === "PAGADO") {
      throw new ConflictError("Este cobro ya fue registrado como pagado");
    }

    this.props.estadoCaja = "PAGADO";
    this.props.metodo = input.metodo;
    this.props.referencia = input.referencia.trim() || null;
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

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

export interface AbonoSnapshot {
  id: string;
  monto: number;
  metodo: MetodoPagoDominio;
  referencia: string | null;
  pagadoEn: string;
}

export interface ComprobanteSnapshot {
  id: string;
  ruta: string;
  createdAt: string;
}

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
  facturaRuta: string | null;
  pagadoEn: string | null;
  abonos?: AbonoSnapshot[];
  comprobantes?: ComprobanteSnapshot[];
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
      facturaRuta: null,
      pagadoEn: null,
      abonos: [],
      comprobantes: [],
    });
  }

  static restaurar(snapshot: CobroSnapshot): Cobro {
    return new Cobro({
      ...snapshot,
      abonos: snapshot.abonos ? [...snapshot.abonos] : [],
      comprobantes: snapshot.comprobantes ? [...snapshot.comprobantes] : [],
    });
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
    const monto = input.monto !== undefined ? Math.round(input.monto) : this.saldoPendiente;
    this.registrarPagos(
      [{ monto, metodo: input.metodo, referencia: input.referencia }],
      { numeroFactura: input.numeroFactura, pagadoEn: input.pagadoEn },
    );
  }

  registrarPagos(
    lineas: Array<{ id?: string; monto: number; metodo: MetodoPagoDominio; referencia?: string | null }>,
    meta: { numeroFactura?: string | null; pagadoEn: Date },
  ): void {
    if (this.props.estadoCaja === "COTIZADO") {
      throw new ValidationError("Solo puedes registrar pagos de servicios completados por cobrar");
    }
    if (this.props.estadoCaja === "PAGADO") {
      throw new ConflictError("Este cobro ya fue registrado como pagado");
    }
    if (lineas.length === 0) {
      throw new ValidationError("Debes registrar al menos un abono");
    }

    const saldo = this.saldoPendiente;
    const normalizadas = lineas.map((l) => ({
      id: l.id ?? globalThis.crypto.randomUUID(),
      monto: Math.round(l.monto),
      metodo: l.metodo,
      referencia: l.referencia?.trim() || null,
      pagadoEn: meta.pagadoEn.toISOString(),
    }));

    if (normalizadas.some((l) => l.monto <= 0)) {
      throw new ValidationError("Cada monto del pago debe ser mayor a 0");
    }

    const totalAbonado = normalizadas.reduce((acc, l) => acc + l.monto, 0);
    if (totalAbonado <= 0 || totalAbonado > saldo) {
      throw new ValidationError(
        "La suma de los pagos debe ser mayor a 0 y no superar el saldo pendiente",
      );
    }

    const nuevoPagado = this.props.valorPagado + totalAbonado;
    const ultimaLinea = normalizadas[normalizadas.length - 1]!;
    this.props.abonos = [...(this.props.abonos ?? []), ...normalizadas];
    this.props.valorPagado = nuevoPagado;
    this.props.estadoCaja = nuevoPagado >= this.props.valor ? "PAGADO" : "PARCIAL";
    this.props.metodo = ultimaLinea.metodo;
    this.props.referencia = ultimaLinea.referencia ?? this.props.referencia;
    this.props.numeroFactura = meta.numeroFactura?.trim() || this.props.numeroFactura;
    this.props.pagadoEn = meta.pagadoEn.toISOString();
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

  get facturaRuta(): string | null {
    return this.props.facturaRuta;
  }

  get comprobantes(): ComprobanteSnapshot[] {
    return this.props.comprobantes ?? [];
  }

  asignarFacturaRuta(ruta: string): void {
    this.agregarComprobantes([ruta]);
  }

  agregarComprobantes(rutas: string[]): void {
    if (this.props.estadoCaja === "COTIZADO") {
      throw new ValidationError("Aún no existe un cobro emitido para asignar factura");
    }
    const limpias = rutas.map((r) => r.trim()).filter(Boolean);
    if (limpias.length === 0) {
      throw new ValidationError("La ruta de la factura no puede estar vacía");
    }
    const ahora = new Date().toISOString();
    const nuevos: ComprobanteSnapshot[] = limpias.map((ruta) => ({
      id: globalThis.crypto.randomUUID(),
      ruta,
      createdAt: ahora,
    }));
    this.props.comprobantes = [...(this.props.comprobantes ?? []), ...nuevos];
    this.props.facturaRuta = this.props.comprobantes[0]?.ruta ?? null;
  }

  eliminarComprobante(comprobanteId: string): ComprobanteSnapshot | null {
    const actuales = this.props.comprobantes ?? [];
    const encontrado = actuales.find((c) => c.id === comprobanteId) ?? null;
    if (!encontrado) return null;
    this.props.comprobantes = actuales.filter((c) => c.id !== comprobanteId);
    this.props.facturaRuta = this.props.comprobantes[0]?.ruta ?? null;
    return encontrado;
  }

  limpiarFacturaRuta(): void {
    this.props.comprobantes = [];
    this.props.facturaRuta = null;
  }

  toDto(): CobroSnapshot {
    return {
      ...this.props,
      abonos: [...(this.props.abonos ?? [])],
      comprobantes: [...(this.props.comprobantes ?? [])],
    };
  }
}

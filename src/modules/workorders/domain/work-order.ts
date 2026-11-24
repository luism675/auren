import { sumarDias } from "@/shared/domain/bogota-date";
import { ValidationError } from "@/shared/domain/errors";
import { assertTransicionValida, type EstadoOrdenDominio } from "./order-status";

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
  fechaProgramada: Date | null;
  valorCotizado: number | null;
  observaciones: string | null;
  frecuenciaRefuerzoDias: number | null;
  ahora: Date;
}

/** Agregado de orden de servicio y su máquina de estados. */
export class OrdenServicio {
  private constructor(private readonly props: OrdenRecord) {}

  static crear(input: CrearOrdenProps): OrdenServicio {
    if (input.valorCotizado !== null && input.valorCotizado < 0) {
      throw new ValidationError("El valor cotizado no puede ser negativo");
    }

    const fechaIso = input.fechaProgramada ? input.fechaProgramada.toISOString() : null;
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
      estado: fechaIso ? "PROGRAMADO" : "NUEVO",
      fechaProgramada: fechaIso,
      valorCotizado: input.valorCotizado,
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
      estado: "NUEVO",
      fechaProgramada: input.fechaPreferida ? input.fechaPreferida.toISOString() : null,
      valorCotizado: input.valorCotizado,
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

  perteneceATecnico(tecnicoId: string): boolean {
    return this.props.tecnicoId === tecnicoId;
  }

  asignarTecnico(tecnicoId: string): void {
    if (this.props.estado === "FINALIZADO" || this.props.estado === "CANCELADO") {
      throw new ValidationError("No puedes asignar técnico a una orden cerrada");
    }
    this.props.tecnicoId = tecnicoId;
  }

  programar(fecha: Date): void {
    assertTransicionValida(this.props.estado, "PROGRAMADO");
    this.props.estado = "PROGRAMADO";
    this.props.fechaProgramada = fecha.toISOString();
  }

  reprogramar(fecha: Date): void {
    assertTransicionValida(this.props.estado, "REPROGRAMADO");
    this.props.estado = "REPROGRAMADO";
    this.props.fechaProgramada = fecha.toISOString();
  }

  iniciar(): void {
    assertTransicionValida(this.props.estado, "EN_PROCESO");
    if (!this.props.tecnicoId) {
      throw new ValidationError("Debes asignar un técnico antes de iniciar la orden");
    }
    this.props.estado = "EN_PROCESO";
  }

  finalizar(observacionFinal: string | null, frecuenciaRefuerzoDias: number | null, ahora: Date): void {
    assertTransicionValida(this.props.estado, "FINALIZADO");
    this.props.estado = "FINALIZADO";
    this.props.observacionFinal = observacionFinal?.trim() || null;
    if (frecuenciaRefuerzoDias) {
      this.props.proximaVisita = sumarDias(ahora, frecuenciaRefuerzoDias).toISOString();
    }
  }

  cancelar(): void {
    assertTransicionValida(this.props.estado, "CANCELADO");
    this.props.estado = "CANCELADO";
  }

  toRecord(): OrdenRecord {
    return { ...this.props };
  }
}

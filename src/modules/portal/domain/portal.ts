import { ConflictError, ForbiddenError, NotFoundError } from "@/shared/domain/errors";

export interface PortalSedeSnapshot {
  id: string;
  nombre: string | null;
  direccion: string;
  municipio: string;
}

export interface PortalProximaVisitaSnapshot {
  ordenNumero: number;
  fechaProgramada: string | null;
  servicioNombre: string;
  sedeDireccion: string;
  municipio: string;
  estadoLabel: string;
  esRefuerzoSugerido: boolean;
}

export interface PortalHistorialItemSnapshot {
  ordenId: string;
  ordenNumero: number;
  fechaServicio: string;
  servicioNombre: string;
  sedeDireccion: string;
  municipio: string;
  tecnicoNombre: string | null;
  valorado: boolean;
}

export interface PortalPendienteValoracionSnapshot {
  ordenId: string;
  ordenNumero: number;
  servicioNombre: string;
  fechaServicio: string;
}

export interface PortalSnapshot {
  token: string;
  clienteId: string;
  nombreCompleto: string;
  codigoReferido: string;
  aceptaContacto: boolean;
  sedes: PortalSedeSnapshot[];
  proximaVisita: PortalProximaVisitaSnapshot | null;
  pendienteValoracion: PortalPendienteValoracionSnapshot | null;
  historial: PortalHistorialItemSnapshot[];
}

export interface RegistrarSolicitudInput {
  ordenNumero: number;
  sedeId: string;
  servicioNombre: string;
  fechaPreferida: string;
}

function clonarSnapshot(props: PortalSnapshot): PortalSnapshot {
  return {
    token: props.token,
    clienteId: props.clienteId,
    nombreCompleto: props.nombreCompleto,
    codigoReferido: props.codigoReferido,
    aceptaContacto: props.aceptaContacto,
    sedes: props.sedes.map((s) => ({ ...s })),
    proximaVisita: props.proximaVisita ? { ...props.proximaVisita } : null,
    pendienteValoracion: props.pendienteValoracion
      ? { ...props.pendienteValoracion }
      : null,
    historial: props.historial.map((h) => ({ ...h })),
  };
}

export class Portal {
  private constructor(private readonly props: PortalSnapshot) {}

  /** Reconstruye el agregado del portal desde almacenamiento sin mutar la fuente. */
  static restaurar(props: PortalSnapshot): Portal {
    return new Portal(clonarSnapshot(props));
  }

  get token(): string {
    return this.props.token;
  }

  get clienteId(): string {
    return this.props.clienteId;
  }

  get nombreCompleto(): string {
    return this.props.nombreCompleto;
  }

  get codigoReferido(): string {
    return this.props.codigoReferido;
  }

  get aceptaContacto(): boolean {
    return this.props.aceptaContacto;
  }

  get sedes(): PortalSedeSnapshot[] {
    return this.props.sedes.map((s) => ({ ...s }));
  }

  get proximaVisita(): PortalProximaVisitaSnapshot | null {
    return this.props.proximaVisita ? { ...this.props.proximaVisita } : null;
  }

  get pendienteValoracion(): PortalPendienteValoracionSnapshot | null {
    return this.props.pendienteValoracion
      ? { ...this.props.pendienteValoracion }
      : null;
  }

  get historial(): PortalHistorialItemSnapshot[] {
    return this.props.historial.map((h) => ({ ...h }));
  }

  buscarSede(sedeId: string): PortalSedeSnapshot {
    const sede = this.props.sedes.find((s) => s.id === sedeId);
    if (!sede) {
      throw new NotFoundError("No encontramos la dirección seleccionada");
    }
    return { ...sede };
  }

  validarOrdenParaValorar(ordenId: string): void {
    const item = this.props.historial.find((h) => h.ordenId === ordenId);
    if (!item) {
      throw new NotFoundError("No encontramos el servicio indicado para valorar");
    }
    if (item.valorado) {
      throw new ConflictError("Este servicio ya fue valorado");
    }
  }

  registrarSolicitud(input: RegistrarSolicitudInput): void {
    const sede = this.buscarSede(input.sedeId);
    const fechaLimpia = input.fechaPreferida.trim();
    const fechaProgramada = fechaLimpia
      ? new Date(`${fechaLimpia}T09:00:00-05:00`).toISOString()
      : null;

    this.props.proximaVisita = {
      ordenNumero: input.ordenNumero,
      fechaProgramada,
      servicioNombre: input.servicioNombre,
      sedeDireccion: sede.direccion,
      municipio: sede.municipio,
      estadoLabel: "Solicitud recibida",
      esRefuerzoSugerido: false,
    };
  }

  valorarServicio(ordenId: string): void {
    this.validarOrdenParaValorar(ordenId);
    const item = this.props.historial.find((h) => h.ordenId === ordenId);
    if (!item) return;

    item.valorado = true;
    if (this.props.pendienteValoracion?.ordenId === ordenId) {
      this.props.pendienteValoracion = null;
    }
  }

  validarReferido(): void {
    if (!this.props.aceptaContacto) {
      throw new ForbiddenError(
        "Para usar el programa de referidos se requiere autorización de tratamiento de datos.",
      );
    }
  }

  toDto(): PortalSnapshot {
    return clonarSnapshot(this.props);
  }
}

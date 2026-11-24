export const ESTADOS_REFERIDO_DOMINIO = [
  "PENDIENTE",
  "CONTACTADO",
  "CONVERTIDO",
  "DESCARTADO",
] as const;

export type EstadoReferidoDominio = (typeof ESTADOS_REFERIDO_DOMINIO)[number];

export interface ReferidoSnapshot {
  id: string;
  referidorId: string;
  referidorNombre: string;
  referidorTelefono: string;
  referidorCodigo: string;
  nombre: string;
  telefono: string;
  estado: EstadoReferidoDominio;
  recompensaEntregada: boolean;
  notas: string | null;
  createdAt: string;
}

export interface CambiosReferido {
  estado: EstadoReferidoDominio;
  recompensaEntregada: boolean;
  notas: string;
}

export class Referido {
  private constructor(private readonly props: ReferidoSnapshot) {}

  /** Reconstruye un referido desde persistencia sin volver a validar. */
  static restaurar(props: ReferidoSnapshot): Referido {
    return new Referido({ ...props });
  }

  get id(): string {
    return this.props.id;
  }

  esActivo(): boolean {
    return this.props.estado === "PENDIENTE" || this.props.estado === "CONTACTADO";
  }

  esConvertido(): boolean {
    return this.props.estado === "CONVERTIDO";
  }

  /** Actualiza el estado de gestión y normaliza notas vacías a null. */
  actualizar(cambios: CambiosReferido): void {
    this.props.estado = cambios.estado;
    this.props.recompensaEntregada = cambios.recompensaEntregada;
    this.props.notas = cambios.notas.trim() || null;
  }

  toDto(): ReferidoSnapshot {
    return { ...this.props };
  }
}

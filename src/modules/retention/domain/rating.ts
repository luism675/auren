export interface ValoracionSnapshot {
  id: string;
  ordenId: string;
  ordenNumero: number;
  clienteNombre: string;
  clienteTelefono: string;
  servicioNombre: string;
  tecnicoNombre: string | null;
  conforme: boolean;
  puntaje: number | null;
  comentario: string | null;
  atendidaEn: string | null;
  createdAt: string;
}

export class Valoracion {
  private constructor(private readonly props: ValoracionSnapshot) {}

  /** Reconstruye una valoración desde persistencia sin volver a validar. */
  static restaurar(props: ValoracionSnapshot): Valoracion {
    return new Valoracion({ ...props });
  }

  get id(): string {
    return this.props.id;
  }

  get puntaje(): number | null {
    return this.props.puntaje;
  }

  estaAtendida(): boolean {
    return this.props.atendidaEn !== null;
  }

  esInconforme(): boolean {
    return !this.props.conforme || (this.props.puntaje !== null && this.props.puntaje <= 3);
  }

  /** Marca la valoración como atendida de forma idempotente conservando la primera fecha. */
  marcarAtendida(fechaIso: string): void {
    this.props.atendidaEn = this.props.atendidaEn ?? fechaIso;
  }

  toDto(): ValoracionSnapshot {
    return { ...this.props };
  }
}

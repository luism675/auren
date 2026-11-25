/** Una sesión dura 7 días; renovarla es un caso de uso aparte. */
export const DURACION_SESION_MS = 8 * 60 * 60 * 1000;
export const INACTIVIDAD_MAX_MS = 60 * 60 * 1000;

export interface SesionProps {
  id: string;
  usuarioId: string;
  tokenHash: string;
  expiraEn: Date;
  revocada: boolean;
}

export class Sesion {
  private constructor(private readonly props: SesionProps) {}

  static crear(input: Omit<SesionProps, "revocada">): Sesion {
    return new Sesion({
      ...input,
      expiraEn: new Date(input.expiraEn.getTime()),
      revocada: false,
    });
  }

  static restaurar(props: SesionProps): Sesion {
    return new Sesion({
      ...props,
      expiraEn: new Date(props.expiraEn.getTime()),
    });
  }

  get id(): string {
    return this.props.id;
  }

  get usuarioId(): string {
    return this.props.usuarioId;
  }

  get tokenHash(): string {
    return this.props.tokenHash;
  }

  get expiraEn(): Date {
    return new Date(this.props.expiraEn.getTime());
  }

  get revocada(): boolean {
    return this.props.revocada;
  }

  estaVigente(ahora: Date): boolean {
    return !this.props.revocada && this.props.expiraEn.getTime() > ahora.getTime();
  }

  revocar(): void {
    this.props.revocada = true;
  }

  toPersistence(): SesionProps {
    return {
      ...this.props,
      expiraEn: new Date(this.props.expiraEn.getTime()),
    };
  }
}

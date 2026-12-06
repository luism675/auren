// 8 horas de sesión web y 60 minutos de inactividad máxima
export const DURACION_SESION_MS = 8 * 60 * 60 * 1000;
export const INACTIVIDAD_MAX_MS = 60 * 60 * 1000;
// 30 días de sesión móvil offline-first y 7 días de gracia tras vencer para rotar token
export const DURACION_SESION_MOVIL_MS = 30 * 24 * 60 * 60 * 1000;
export const VENTANA_GRACIA_REFRESH_MOVIL_MS = 7 * 24 * 60 * 60 * 1000;
export const PREFIJO_DISPOSITIVO_MOVIL = "App móvil";

export interface SesionProps {
  id: string;
  usuarioId: string;
  tokenHash: string;
  expiraEn: Date;
  revocada: boolean;
  ultimaActividadEn: Date;
  ultimaRuta: string | null;
  ip: string | null;
  dispositivo: string | null;
  cerradaEn: Date | null;
}

export class Sesion {
  private constructor(private readonly props: SesionProps) {}

  static crear(
    input: Omit<
      SesionProps,
      "revocada" | "ultimaActividadEn" | "ultimaRuta" | "ip" | "dispositivo" | "cerradaEn"
    > & {
      ultimaActividadEn?: Date;
      ultimaRuta?: string | null;
      ip?: string | null;
      dispositivo?: string | null;
      cerradaEn?: Date | null;
    },
  ): Sesion {
    const ultimaActividadEn = input.ultimaActividadEn
      ? new Date(input.ultimaActividadEn.getTime())
      : new Date();
    const rutaNormalizada =
      input.ultimaRuta === undefined
        ? null
        : input.ultimaRuta
          ? input.ultimaRuta.trim().slice(0, 200) || null
          : null;
    const ipNormalizada = input.ip ? input.ip.trim().slice(0, 64) || null : null;
    const dispositivoNormalizado = input.dispositivo
      ? input.dispositivo.trim().slice(0, 200) || null
      : null;
    const cerradaEn = input.cerradaEn ? new Date(input.cerradaEn.getTime()) : null;

    return new Sesion({
      ...input,
      expiraEn: new Date(input.expiraEn.getTime()),
      revocada: false,
      ultimaActividadEn,
      ultimaRuta: rutaNormalizada,
      ip: ipNormalizada,
      dispositivo: dispositivoNormalizado,
      cerradaEn,
    });
  }

  static restaurar(props: SesionProps): Sesion {
    return new Sesion({
      ...props,
      expiraEn: new Date(props.expiraEn.getTime()),
      ultimaActividadEn: new Date(props.ultimaActividadEn.getTime()),
      cerradaEn: props.cerradaEn ? new Date(props.cerradaEn.getTime()) : null,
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

  get ultimaActividadEn(): Date {
    return new Date(this.props.ultimaActividadEn.getTime());
  }

  get ultimaRuta(): string | null {
    return this.props.ultimaRuta;
  }

  get ip(): string | null {
    return this.props.ip;
  }

  get dispositivo(): string | null {
    return this.props.dispositivo;
  }

  get cerradaEn(): Date | null {
    return this.props.cerradaEn ? new Date(this.props.cerradaEn.getTime()) : null;
  }

  esSesionMovil(): boolean {
    return Boolean(this.props.dispositivo?.startsWith(PREFIJO_DISPOSITIVO_MOVIL));
  }

  estaVigente(ahora: Date): boolean {
    if (this.props.revocada) return false;
    if (this.props.expiraEn.getTime() <= ahora.getTime()) return false;
    if (this.esSesionMovil()) return true;
    return ahora.getTime() - this.props.ultimaActividadEn.getTime() <= INACTIVIDAD_MAX_MS;
  }

  puedeRefrescar(ahora: Date): boolean {
    if (this.props.revocada) return false;
    if (this.esSesionMovil()) {
      return ahora.getTime() <= this.props.expiraEn.getTime() + VENTANA_GRACIA_REFRESH_MOVIL_MS;
    }
    return this.estaVigente(ahora);
  }

  registrarActividad(ahora: Date, ruta?: string | null): void {
    this.props.ultimaActividadEn = new Date(ahora.getTime());
    if (ruta !== undefined) {
      this.props.ultimaRuta = ruta ? ruta.trim().slice(0, 200) || null : null;
    }
  }

  revocar(ahora?: Date): void {
    this.props.revocada = true;
    this.props.cerradaEn = ahora ? new Date(ahora.getTime()) : new Date();
  }

  toPersistence(): SesionProps {
    return {
      ...this.props,
      expiraEn: new Date(this.props.expiraEn.getTime()),
      ultimaActividadEn: new Date(this.props.ultimaActividadEn.getTime()),
      cerradaEn: this.props.cerradaEn ? new Date(this.props.cerradaEn.getTime()) : null,
    };
  }
}

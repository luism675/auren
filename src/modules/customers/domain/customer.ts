import { ValidationError } from "@/shared/domain/errors";
import { Sede, type CrearSedeProps, type DatosSedeProps, type SedeSnapshot } from "./branch";

export type TipoClienteDominio = "PERSONA" | "EMPRESA";

export interface ClienteSnapshot {
  id: string;
  tipo: TipoClienteDominio;
  nombre: string;
  apellido: string | null;
  razonSocial: string | null;
  documento: string | null;
  telefono: string;
  correo: string | null;
  codigoReferido: string;
  aceptaContacto: boolean;
  consentimientoEn: string | null;
  notas: string | null;
  createdAt: string;
  sedes: SedeSnapshot[];
}

export interface CrearClienteProps {
  id: string;
  tipo: TipoClienteDominio;
  nombre: string;
  apellido: string;
  razonSocial: string;
  documento: string;
  telefono: string;
  correo: string;
  codigoReferido: string;
  aceptaContacto: boolean;
  notas: string;
  ahora: Date;
  sedeInicial: CrearSedeProps;
}

export type ActualizarDatosClienteProps = Omit<
  CrearClienteProps,
  "id" | "codigoReferido" | "ahora" | "sedeInicial"
>;

export interface SedeCambio extends DatosSedeProps {
  id?: string;
  activa: boolean;
}

type DatosClienteNormalizados = Pick<
  ClienteSnapshot,
  | "tipo"
  | "nombre"
  | "apellido"
  | "razonSocial"
  | "documento"
  | "telefono"
  | "correo"
  | "aceptaContacto"
  | "notas"
>;

const EMAIL_VALIDO = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function textoOpcional(valor: string): string | null {
  const limpio = valor.trim();
  return limpio.length > 0 ? limpio : null;
}

function soloDigitos(valor: string): string {
  return valor.replace(/\D/g, "");
}

function normalizarDatosCliente(input: ActualizarDatosClienteProps): DatosClienteNormalizados {
  const nombre = input.nombre.trim();
  if (nombre.length < 2) {
    throw new ValidationError("El nombre debe tener al menos 2 caracteres");
  }

  const telefono = soloDigitos(input.telefono);
  if (telefono.length < 7) {
    throw new ValidationError("El teléfono debe tener al menos 7 dígitos");
  }

  const correo = textoOpcional(input.correo);
  if (correo && !EMAIL_VALIDO.test(correo)) {
    throw new ValidationError("El correo electrónico no es válido");
  }

  return {
    tipo: input.tipo,
    nombre,
    apellido: input.tipo === "PERSONA" ? textoOpcional(input.apellido) : null,
    razonSocial: input.tipo === "EMPRESA" ? textoOpcional(input.razonSocial) : null,
    documento: textoOpcional(input.documento),
    telefono,
    correo,
    aceptaContacto: input.aceptaContacto,
    notas: textoOpcional(input.notas),
  };
}

/** Agregado raíz de cliente con sus sedes y consentimiento Ley 1581. */
export class Cliente {
  private constructor(
    private props: Omit<ClienteSnapshot, "sedes">,
    private readonly _sedes: Sede[],
    private _deletedAt: string | null = null,
  ) {}

  static crear(input: CrearClienteProps): Cliente {
    const datos = normalizarDatosCliente(input);
    const sedeInicial = Sede.crear(input.sedeInicial);
    const ahoraIso = input.ahora.toISOString();

    return new Cliente(
      {
        id: input.id,
        ...datos,
        codigoReferido: input.codigoReferido,
        consentimientoEn: datos.aceptaContacto ? ahoraIso : null,
        createdAt: ahoraIso,
      },
      [sedeInicial],
      null,
    );
  }

  static restaurar(snapshot: ClienteSnapshot, deletedAt: string | null = null): Cliente {
    const { sedes, ...resto } = snapshot;
    return new Cliente(
      { ...resto },
      sedes.map((s) => Sede.restaurar(s)),
      deletedAt,
    );
  }

  get id(): string {
    return this.props.id;
  }

  get tipo(): TipoClienteDominio {
    return this.props.tipo;
  }

  get telefono(): string {
    return this.props.telefono;
  }

  get codigoReferido(): string {
    return this.props.codigoReferido;
  }

  get aceptaContacto(): boolean {
    return this.props.aceptaContacto;
  }

  get deletedAt(): string | null {
    return this._deletedAt;
  }

  estaArchivado(): boolean {
    return this._deletedAt !== null;
  }

  archivar(ahora: Date): void {
    this._deletedAt = ahora.toISOString();
  }

  nombreParaMostrar(): string {
    if (this.props.tipo === "PERSONA") {
      return `${this.props.nombre} ${this.props.apellido ?? ""}`.trim();
    }
    return this.props.nombre;
  }

  buscarSede(sedeId: string): Sede | null {
    return this._sedes.find((s) => s.id === sedeId) ?? null;
  }

  /** Actualiza datos propios; `consentimientoEn` solo cambia si cambia `aceptaContacto` (Ley 1581). */
  actualizarDatos(input: ActualizarDatosClienteProps, ahora: Date): void {
    const datos = normalizarDatosCliente(input);
    const cambioConsentimiento = datos.aceptaContacto !== this.props.aceptaContacto;
    let consentimientoEn = this.props.consentimientoEn;
    if (cambioConsentimiento) {
      consentimientoEn = datos.aceptaContacto ? ahora.toISOString() : null;
    }
    this.props = { ...this.props, ...datos, consentimientoEn };
  }

  /** Aplica altas y cambios de sedes; nunca elimina. Exige al menos una sede activa. */
  sincronizarSedes(cambios: SedeCambio[], generarId: () => string): void {
    for (const { id, activa, ...datos } of cambios) {
      if (id) {
        const sede = this.buscarSede(id);
        if (!sede) {
          throw new ValidationError("Una de las sedes no pertenece a este cliente");
        }
        sede.actualizar(datos);
        sede.cambiarEstado(activa);
      } else {
        const sede = Sede.crear({ id: generarId(), ...datos });
        sede.cambiarEstado(activa);
        this._sedes.push(sede);
      }
    }

    if (!this._sedes.some((s) => s.activa)) {
      throw new ValidationError("El cliente debe tener al menos una sede activa");
    }
  }

  toDto(): ClienteSnapshot {
    return {
      ...this.props,
      sedes: this._sedes.map((s) => s.toDto()),
    };
  }
}

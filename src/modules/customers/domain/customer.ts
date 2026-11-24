import { ValidationError } from "@/shared/domain/errors";
import { Sede, type CrearSedeProps, type SedeSnapshot } from "./branch";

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

const EMAIL_VALIDO = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function textoOpcional(valor: string): string | null {
  const limpio = valor.trim();
  return limpio.length > 0 ? limpio : null;
}

function soloDigitos(valor: string): string {
  return valor.replace(/\D/g, "");
}

/** Agregado raíz de cliente con sus sedes y consentimiento Ley 1581. */
export class Cliente {
  private constructor(
    private readonly props: Omit<ClienteSnapshot, "sedes">,
    private readonly _sedes: Sede[],
  ) {}

  static crear(input: CrearClienteProps): Cliente {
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

    const sedeInicial = Sede.crear(input.sedeInicial);
    const ahoraIso = input.ahora.toISOString();

    return new Cliente(
      {
        id: input.id,
        tipo: input.tipo,
        nombre,
        apellido: input.tipo === "PERSONA" ? textoOpcional(input.apellido) : null,
        razonSocial: input.tipo === "EMPRESA" ? textoOpcional(input.razonSocial) : null,
        documento: textoOpcional(input.documento),
        telefono,
        correo,
        codigoReferido: input.codigoReferido,
        aceptaContacto: input.aceptaContacto,
        consentimientoEn: input.aceptaContacto ? ahoraIso : null,
        notas: textoOpcional(input.notas),
        createdAt: ahoraIso,
      },
      [sedeInicial],
    );
  }

  static restaurar(snapshot: ClienteSnapshot): Cliente {
    const { sedes, ...resto } = snapshot;
    return new Cliente(
      { ...resto },
      sedes.map((s) => Sede.restaurar(s)),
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

  nombreParaMostrar(): string {
    if (this.props.tipo === "PERSONA") {
      return `${this.props.nombre} ${this.props.apellido ?? ""}`.trim();
    }
    return this.props.nombre;
  }

  buscarSede(sedeId: string): Sede | null {
    return this._sedes.find((s) => s.id === sedeId) ?? null;
  }

  toDto(): ClienteSnapshot {
    return {
      ...this.props,
      sedes: this._sedes.map((s) => s.toDto()),
    };
  }
}

import { ValidationError } from "@/shared/domain/errors";

export interface SedeSnapshot {
  id: string;
  nombre: string | null;
  direccion: string;
  barrio: string | null;
  municipio: string;
  linkMaps: string | null;
  tipoLugar: string | null;
  contactoNombre: string | null;
  contactoTelefono: string | null;
  notas: string | null;
  activa: boolean;
}

export interface CrearSedeProps {
  id: string;
  nombre: string;
  direccion: string;
  barrio: string;
  municipio: string;
  linkMaps: string;
  tipoLugar: string;
  contactoNombre: string;
  contactoTelefono: string;
  notas: string;
}

function textoOpcional(valor: string): string | null {
  const limpio = valor.trim();
  return limpio.length > 0 ? limpio : null;
}

function soloDigitosOpcional(valor: string): string | null {
  const digits = valor.replace(/\D/g, "");
  return digits.length > 0 ? digits : null;
}

/** Entidad de sede o dirección asociada a un cliente. */
export class Sede {
  private constructor(private readonly props: SedeSnapshot) {}

  static crear(input: CrearSedeProps): Sede {
    const direccion = input.direccion.trim();
    const municipio = input.municipio.trim();

    if (direccion.length < 5) {
      throw new ValidationError("La dirección debe tener al menos 5 caracteres");
    }
    if (municipio.length < 2) {
      throw new ValidationError("El municipio debe tener al menos 2 caracteres");
    }

    const contactoTelefono = soloDigitosOpcional(input.contactoTelefono);
    if (contactoTelefono && contactoTelefono.length < 7) {
      throw new ValidationError("El teléfono de contacto debe tener al menos 7 dígitos");
    }

    return new Sede({
      id: input.id,
      nombre: textoOpcional(input.nombre) ?? "Sede principal",
      direccion,
      barrio: textoOpcional(input.barrio),
      municipio,
      linkMaps: textoOpcional(input.linkMaps),
      tipoLugar: textoOpcional(input.tipoLugar),
      contactoNombre: textoOpcional(input.contactoNombre),
      contactoTelefono,
      notas: textoOpcional(input.notas),
      activa: true,
    });
  }

  static restaurar(props: SedeSnapshot): Sede {
    return new Sede({ ...props });
  }

  get id(): string {
    return this.props.id;
  }

  get activa(): boolean {
    return this.props.activa;
  }

  toDto(): SedeSnapshot {
    return { ...this.props };
  }
}

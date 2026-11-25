import { ValidationError } from "@/shared/domain/errors";
import {
  normalizarBarrio,
  resolverCorregimiento,
  resolverMunicipioCanonico,
} from "./colombia-locations";

export interface SedeSnapshot {
  id: string;
  nombre: string | null;
  direccion: string;
  barrio: string | null;
  municipio: string;
  linkMaps: string | null;
  tipoLugar: string | null;
  areaM2: number | null;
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
  areaM2?: number | null;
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

export type DatosSedeProps = Omit<CrearSedeProps, "id">;

type DatosSedeNormalizados = Omit<SedeSnapshot, "id" | "activa">;

function normalizarDatosSede(input: DatosSedeProps): DatosSedeNormalizados {
  const direccion = input.direccion.trim();
  let municipio = resolverMunicipioCanonico(input.municipio);
  let barrioEntrada = input.barrio;

  if (!municipio) {
    const corregimiento = resolverCorregimiento(input.municipio);
    if (corregimiento) {
      municipio = corregimiento.municipio;
      if (!barrioEntrada.trim()) {
        barrioEntrada = corregimiento.nombre;
      }
    }
  }

  if (direccion.length < 5) {
    throw new ValidationError("La dirección debe tener al menos 5 caracteres");
  }
  if (!municipio) {
    throw new ValidationError("Selecciona un municipio válido de Colombia");
  }

  const contactoTelefono = soloDigitosOpcional(input.contactoTelefono);
  if (contactoTelefono && contactoTelefono.length < 7) {
    throw new ValidationError("El teléfono de contacto debe tener al menos 7 dígitos");
  }

  const areaM2 = input.areaM2 ?? null;
  if (areaM2 !== null && (!Number.isInteger(areaM2) || areaM2 < 1)) {
    throw new ValidationError("El área en m² debe ser un número entero mayor a 0");
  }

  return {
    nombre: textoOpcional(input.nombre) ?? "Sede principal",
    direccion,
    barrio: normalizarBarrio(barrioEntrada, municipio),
    municipio,
    linkMaps: textoOpcional(input.linkMaps),
    tipoLugar: textoOpcional(input.tipoLugar),
    areaM2,
    contactoNombre: textoOpcional(input.contactoNombre),
    contactoTelefono,
    notas: textoOpcional(input.notas),
  };
}

/** Entidad de sede o dirección asociada a un cliente. */
export class Sede {
  private constructor(private props: SedeSnapshot) {}

  static crear(input: CrearSedeProps): Sede {
    const { id, ...datos } = input;
    return new Sede({ id, ...normalizarDatosSede(datos), activa: true });
  }

  /** Reemplaza los datos editables; conserva `id` y `activa`. */
  actualizar(datos: DatosSedeProps): void {
    this.props = { ...this.props, ...normalizarDatosSede(datos) };
  }

  cambiarEstado(activa: boolean): void {
    this.props = { ...this.props, activa };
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

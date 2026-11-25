import { ValidationError } from "@/shared/domain/errors";

export interface ServicioSnapshot {
  id: string;
  nombre: string;
  descripcion: string | null;
  precioMinM2: number | null;
  precioMaxM2: number | null;
  frecuenciaRefuerzoDias: number | null;
  requiereCertificado: boolean;
  activo: boolean;
}

export interface CambiosServicio {
  nombre?: string;
  descripcion?: string | null;
  precioMinM2?: number | null;
  precioMaxM2?: number | null;
  frecuenciaRefuerzoDias?: number | null;
  requiereCertificado?: boolean;
  activo?: boolean;
}

function validarNombre(nombre: string): string {
  const limpio = nombre.trim();
  if (limpio.length < 3) {
    throw new ValidationError("El nombre debe tener al menos 3 caracteres");
  }
  return limpio;
}

function validarRangoPreciosM2(min: number | null, max: number | null): void {
  if (min !== null && min < 0) {
    throw new ValidationError("El precio mínimo por m² no puede ser negativo");
  }
  if (max !== null && max < 0) {
    throw new ValidationError("El precio máximo por m² no puede ser negativo");
  }
  if (min !== null && max !== null && max < min) {
    throw new ValidationError("El precio máximo por m² no puede ser menor al mínimo");
  }
}

export class Servicio {
  private constructor(private readonly props: ServicioSnapshot) {}

  /** Crea un servicio nuevo aplicando las reglas de negocio. */
  static crear(input: Omit<ServicioSnapshot, "activo">): Servicio {
    const nombre = validarNombre(input.nombre);
    validarRangoPreciosM2(input.precioMinM2, input.precioMaxM2);
    const descripcion = input.descripcion?.trim() || null;

    return new Servicio({
      ...input,
      nombre,
      descripcion,
      activo: true,
    });
  }

  /** Reconstruye desde la base de datos sin volver a validar. */
  static restaurar(props: ServicioSnapshot): Servicio {
    return new Servicio({ ...props });
  }

  get id(): string {
    return this.props.id;
  }

  get nombre(): string {
    return this.props.nombre;
  }

  actualizar(cambios: CambiosServicio): void {
    const nextMin =
      cambios.precioMinM2 !== undefined ? cambios.precioMinM2 : this.props.precioMinM2;
    const nextMax =
      cambios.precioMaxM2 !== undefined ? cambios.precioMaxM2 : this.props.precioMaxM2;

    if (cambios.precioMinM2 !== undefined || cambios.precioMaxM2 !== undefined) {
      validarRangoPreciosM2(nextMin, nextMax);
    }
    if (cambios.nombre !== undefined) {
      this.props.nombre = validarNombre(cambios.nombre);
    }
    if (cambios.descripcion !== undefined) {
      this.props.descripcion = cambios.descripcion?.trim() || null;
    }
    if (cambios.precioMinM2 !== undefined) {
      this.props.precioMinM2 = cambios.precioMinM2;
    }
    if (cambios.precioMaxM2 !== undefined) {
      this.props.precioMaxM2 = cambios.precioMaxM2;
    }
    if (cambios.frecuenciaRefuerzoDias !== undefined) {
      this.props.frecuenciaRefuerzoDias = cambios.frecuenciaRefuerzoDias;
    }
    if (cambios.requiereCertificado !== undefined) {
      this.props.requiereCertificado = cambios.requiereCertificado;
    }
    if (cambios.activo !== undefined) {
      this.props.activo = cambios.activo;
    }
  }

  activar(): void {
    this.props.activo = true;
  }

  desactivar(): void {
    this.props.activo = false;
  }

  toDto(): ServicioSnapshot {
    return { ...this.props };
  }
}

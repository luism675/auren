import { ValidationError } from "@/shared/domain/errors";

export interface ServicioSnapshot {
  id: string;
  nombre: string;
  descripcion: string | null;
  precioBase: number | null;
  frecuenciaRefuerzoDias: number | null;
  requiereCertificado: boolean;
  activo: boolean;
}

export interface CambiosServicio {
  nombre?: string;
  descripcion?: string | null;
  precioBase?: number | null;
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

function validarPrecio(precio: number | null): void {
  if (precio !== null && precio < 0) {
    throw new ValidationError("El precio no puede ser negativo");
  }
}

export class Servicio {
  private constructor(private readonly props: ServicioSnapshot) {}

  /** Crea un servicio nuevo aplicando las reglas de negocio. */
  static crear(input: Omit<ServicioSnapshot, "activo">): Servicio {
    const nombre = validarNombre(input.nombre);
    validarPrecio(input.precioBase);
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
    if (cambios.nombre !== undefined) {
      this.props.nombre = validarNombre(cambios.nombre);
    }
    if (cambios.descripcion !== undefined) {
      this.props.descripcion = cambios.descripcion?.trim() || null;
    }
    if (cambios.precioBase !== undefined) {
      validarPrecio(cambios.precioBase);
      this.props.precioBase = cambios.precioBase;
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

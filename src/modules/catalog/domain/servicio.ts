import { ValidationError } from "@/shared/domain/errors";
import type { ServicioDto } from "../contracts";

export class Servicio {
  private constructor(private readonly props: ServicioDto) {}

  /** Crea un servicio nuevo aplicando las reglas de negocio. */
  static crear(input: Omit<ServicioDto, "activo">): Servicio {
    const nombre = input.nombre.trim();
    if (nombre.length < 3) throw new ValidationError("El nombre debe tener al menos 3 caracteres");
    if (input.precioBase !== null && input.precioBase < 0) {
      throw new ValidationError("El precio no puede ser negativo");
    }
    return new Servicio({ ...input, nombre, activo: true });
  }

  /** Reconstruye desde la base de datos sin volver a validar. */
  static restaurar(props: ServicioDto): Servicio {
    return new Servicio(props);
  }

  get id(): string {
    return this.props.id;
  }

  desactivar(): void {
    this.props.activo = false;
  }

  toDto(): ServicioDto {
    return { ...this.props };
  }
}

import { ValidationError } from "@/shared/domain/errors";
import type { RolAuditoria } from "./audit-types";

export interface SesionActividadSnapshot {
  id: string;
  usuarioId: string;
  usuarioNombre: string;
  usuarioEmail: string;
  usuarioRol: RolAuditoria;
  inicioEn: string;
  salidaEn: string | null;
  duracionMinutos: number;
  activa: boolean;
  ip: string;
  dispositivo: string;
  accionesCount: number;
}

function validarTextoRequerido(valor: string, mensaje: string): string {
  const limpio = valor.trim();
  if (!limpio) {
    throw new ValidationError(mensaje);
  }
  return limpio;
}

function validarNoNegativo(valor: number, mensaje: string): void {
  if (valor < 0) {
    throw new ValidationError(mensaje);
  }
}

/** Entidad de dominio que representa una sesión de actividad registrada. */
export class SesionActividad {
  private constructor(private readonly props: SesionActividadSnapshot) {}

  static crear(input: SesionActividadSnapshot): SesionActividad {
    validarNoNegativo(input.duracionMinutos, "La duración de la sesión no puede ser negativa");
    validarNoNegativo(input.accionesCount, "El conteo de acciones no puede ser negativo");

    return new SesionActividad({
      ...input,
      usuarioNombre: validarTextoRequerido(input.usuarioNombre, "El nombre de usuario es requerido"),
      usuarioEmail: validarTextoRequerido(input.usuarioEmail, "El correo de usuario es requerido"),
      ip: validarTextoRequerido(input.ip, "La dirección IP es requerida"),
      dispositivo: validarTextoRequerido(input.dispositivo, "El dispositivo es requerido"),
    });
  }

  static restaurar(props: SesionActividadSnapshot): SesionActividad {
    return new SesionActividad({ ...props });
  }

  get id(): string {
    return this.props.id;
  }

  get inicioEn(): string {
    return this.props.inicioEn;
  }

  get duracionMinutos(): number {
    return this.props.duracionMinutos;
  }

  get activa(): boolean {
    return this.props.activa;
  }

  toDto(): SesionActividadSnapshot {
    return { ...this.props };
  }
}

import { ValidationError } from "@/shared/domain/errors";
import type {
  AccionAuditoriaDominio,
  ModuloAuditoriaDominio,
  RolAuditoria,
  ValorAuditoriaDominio,
} from "./audit-types";

export interface LogAuditoriaSnapshot {
  id: string;
  fechaEn: string;
  usuarioId: string;
  usuarioNombre: string;
  usuarioRol: RolAuditoria;
  accion: AccionAuditoriaDominio;
  modulo: ModuloAuditoriaDominio;
  entidadTipo: string;
  entidadId: string;
  entidadEtiqueta: string;
  resumen: string;
  antes: Record<string, ValorAuditoriaDominio> | null;
  despues: Record<string, ValorAuditoriaDominio> | null;
  ip: string;
}

function clonarRegistro(
  registro: Record<string, ValorAuditoriaDominio> | null,
): Record<string, ValorAuditoriaDominio> | null {
  return registro ? { ...registro } : null;
}

function validarTextoRequerido(valor: string, mensaje: string): string {
  const limpio = valor.trim();
  if (!limpio) {
    throw new ValidationError(mensaje);
  }
  return limpio;
}

/** Entidad de dominio que representa un evento inmutable de auditoría. */
export class LogAuditoria {
  private constructor(private readonly props: LogAuditoriaSnapshot) {}

  static crear(input: LogAuditoriaSnapshot): LogAuditoria {
    return new LogAuditoria({
      ...input,
      usuarioNombre: validarTextoRequerido(input.usuarioNombre, "El nombre de usuario es requerido"),
      entidadTipo: validarTextoRequerido(input.entidadTipo, "El tipo de entidad es requerido"),
      entidadId: validarTextoRequerido(input.entidadId, "El identificador de entidad es requerido"),
      entidadEtiqueta: validarTextoRequerido(input.entidadEtiqueta, "La etiqueta de entidad es requerida"),
      resumen: validarTextoRequerido(input.resumen, "El resumen del evento es requerido"),
      ip: validarTextoRequerido(input.ip, "La dirección IP es requerida"),
      antes: clonarRegistro(input.antes),
      despues: clonarRegistro(input.despues),
    });
  }

  static restaurar(props: LogAuditoriaSnapshot): LogAuditoria {
    return new LogAuditoria({
      ...props,
      antes: clonarRegistro(props.antes),
      despues: clonarRegistro(props.despues),
    });
  }

  get id(): string {
    return this.props.id;
  }

  get fechaEn(): string {
    return this.props.fechaEn;
  }

  get accion(): AccionAuditoriaDominio {
    return this.props.accion;
  }

  toDto(): LogAuditoriaSnapshot {
    return {
      ...this.props,
      antes: clonarRegistro(this.props.antes),
      despues: clonarRegistro(this.props.despues),
    };
  }
}

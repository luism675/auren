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

export const LIMITES_AUDITORIA = {
  usuarioNombre: 160,
  entidadTipo: 60,
  entidadId: 100,
  entidadEtiqueta: 200,
  resumen: 500,
  ip: 64,
} as const;

function acotarTextoRequerido(valor: string, max: number, mensaje: string): string {
  const limpio = valor.trim();
  if (!limpio) {
    throw new ValidationError(mensaje);
  }
  if (limpio.length <= max) return limpio;
  return `${limpio.slice(0, max - 1)}…`;
}

/** Entidad de dominio que representa un evento inmutable de auditoría. */
export class LogAuditoria {
  private constructor(private readonly props: LogAuditoriaSnapshot) {}

  static crear(input: LogAuditoriaSnapshot): LogAuditoria {
    return new LogAuditoria({
      ...input,
      usuarioNombre: acotarTextoRequerido(
        input.usuarioNombre,
        LIMITES_AUDITORIA.usuarioNombre,
        "El nombre de usuario es requerido",
      ),
      entidadTipo: acotarTextoRequerido(
        input.entidadTipo,
        LIMITES_AUDITORIA.entidadTipo,
        "El tipo de entidad es requerido",
      ),
      entidadId: acotarTextoRequerido(
        input.entidadId,
        LIMITES_AUDITORIA.entidadId,
        "El identificador de entidad es requerido",
      ),
      entidadEtiqueta: acotarTextoRequerido(
        input.entidadEtiqueta,
        LIMITES_AUDITORIA.entidadEtiqueta,
        "La etiqueta de entidad es requerida",
      ),
      resumen: acotarTextoRequerido(
        input.resumen,
        LIMITES_AUDITORIA.resumen,
        "El resumen del evento es requerido",
      ),
      ip: acotarTextoRequerido(
        input.ip,
        LIMITES_AUDITORIA.ip,
        "La dirección IP es requerida",
      ),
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

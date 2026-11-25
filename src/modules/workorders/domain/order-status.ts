import { ValidationError } from "@/shared/domain/errors";

export type EstadoOrdenDominio =
  | "POR_CONFIRMAR"
  | "CONFIRMADA"
  | "EN_EJECUCION"
  | "COMPLETADA"
  | "REPROGRAMADA"
  | "CANCELADA";

export type EstadoInicialOrdenDominio = "POR_CONFIRMAR" | "CONFIRMADA";

export type MetodoPagoOrdenDominio = "EFECTIVO" | "TRANSFERENCIA" | "TARJETA" | "OTRO";

export type EstadoPagoOrdenDominio = "PENDIENTE" | "PARCIAL" | "PAGADO";

export const TRANSICIONES_VALIDAS: Record<EstadoOrdenDominio, readonly EstadoOrdenDominio[]> = {
  POR_CONFIRMAR: ["CONFIRMADA", "CANCELADA"],
  CONFIRMADA: ["EN_EJECUCION", "REPROGRAMADA", "CANCELADA"],
  REPROGRAMADA: ["CONFIRMADA", "EN_EJECUCION", "CANCELADA"],
  EN_EJECUCION: ["COMPLETADA"],
  COMPLETADA: [],
  CANCELADA: [],
};

export function puedeTransicionar(
  actual: EstadoOrdenDominio,
  siguiente: EstadoOrdenDominio,
): boolean {
  return TRANSICIONES_VALIDAS[actual].includes(siguiente);
}

export function assertTransicionValida(
  actual: EstadoOrdenDominio,
  siguiente: EstadoOrdenDominio,
): void {
  if (!puedeTransicionar(actual, siguiente)) {
    throw new ValidationError(`No se puede pasar una orden de ${actual} a ${siguiente}`);
  }
}

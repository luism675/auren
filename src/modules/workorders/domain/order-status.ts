import { ValidationError } from "@/shared/domain/errors";

export type EstadoOrdenDominio =
  | "NUEVO"
  | "PROGRAMADO"
  | "EN_PROCESO"
  | "FINALIZADO"
  | "CANCELADO"
  | "REPROGRAMADO";

export const TRANSICIONES_VALIDAS: Record<EstadoOrdenDominio, readonly EstadoOrdenDominio[]> = {
  NUEVO: ["PROGRAMADO", "CANCELADO"],
  PROGRAMADO: ["EN_PROCESO", "REPROGRAMADO", "CANCELADO"],
  REPROGRAMADO: ["PROGRAMADO", "EN_PROCESO", "CANCELADO"],
  EN_PROCESO: ["FINALIZADO"],
  FINALIZADO: [],
  CANCELADO: [],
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

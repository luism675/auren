/** Puerto de solo lectura para consultar cobros y totales pendientes. */
export type { CobrosQuery } from "./composition";

/** Totales de caja que devuelve `CobrosQuery.obtenerTotales`. */
export type { TotalesCobros } from "./contracts";

/** Fábrica del puerto de consulta de cobros para otros slices. */
export { makeCobrosQuery } from "./composition";

/** Registra explícitamente los suscriptores de eventos del slice billing. */
export { registerBillingSubscribers } from "./composition";

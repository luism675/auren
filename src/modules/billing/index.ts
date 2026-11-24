/** Puerto de solo lectura para consultar cobros y totales pendientes. */
export type { CobrosQuery } from "./composition";

/** Fábrica del puerto de consulta de cobros para otros slices. */
export { makeCobrosQuery } from "./composition";

/** Puerto de solo lectura para consultar clientes y sedes desde otros slices. */
export type { ClientesQuery } from "./composition";

/** Fábrica del puerto de consulta de clientes y sedes. */
export { makeClientesQuery } from "./composition";

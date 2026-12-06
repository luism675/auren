/** Puerto de solo lectura para consultar el resumen de retención desde otros slices. */
export type { RetencionResumenQuery } from "./composition";

/** Fábrica del puerto de consulta del resumen de retención. */
export { makeRetencionResumenQuery } from "./composition";

/** Puerto de escritura y tipos de entrada para registrar valoraciones y referidos desde otros slices. */
export type {
  RegistrarReferidoInput,
  RegistrarValoracionInput,
  RetencionComandos,
} from "./composition";

/** Fábrica del puerto de comandos de retención. */
export { makeRetencionComandos } from "./composition";

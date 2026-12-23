/** Evento publicado cuando una orden de servicio finaliza. */
export type { OrdenFinalizadaEvent } from "./composition";

/** Puerto de solo lectura para consultar órdenes desde otros slices. */
export type { OrdenesQuery } from "./composition";

/** Agenda y agregados que devuelve `OrdenesQuery.obtenerEstadisticas`. */
export type { EstadisticasOrdenes } from "./contracts";

/** Puerto de comando para crear órdenes solicitadas desde el portal del cliente. */
export type {
  CrearOrdenDesdePortal,
  CrearOrdenDesdePortalInput,
  CrearOrdenDesdePortalResult,
} from "./application/create-portal-order";

/** Fábrica del puerto de consulta de órdenes de servicio. */
export { makeOrdenesQuery } from "./composition";

/** Fábrica del puerto de comando para crear órdenes desde el portal. */
export { makeCrearOrdenDesdePortal } from "./composition";

/** Comprueba si un actor puede ver el archivo de una evidencia; la usa la ruta de archivos. */
export { makeVerificarAccesoEvidencia } from "./composition";

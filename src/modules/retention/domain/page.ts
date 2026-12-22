/** Página solicitada; `pagina` empieza en 1. */
export interface PaginaSolicitada {
  pagina: number;
  porPagina: number;
}

/** Registros de una página y total de los que cumplen los filtros. */
export interface PaginaDe<T> {
  items: T[];
  total: number;
}

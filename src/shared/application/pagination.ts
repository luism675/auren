export const POR_PAGINA_DEFECTO = 25;
export const POR_PAGINA_MAXIMO = 100;

/** Página solicitada; `pagina` empieza en 1. */
export interface Paginacion {
  pagina: number;
  porPagina: number;
}

/** Respuesta de una lista paginada; `total` cuenta lo filtrado, no solo la página. */
export interface ListaPaginada<T> extends Paginacion {
  items: T[];
  total: number;
}

/** Traduce la página a los argumentos `skip` y `take` de la consulta. */
export function aRango({ pagina, porPagina }: Paginacion): { skip: number; take: number } {
  return { skip: (pagina - 1) * porPagina, take: porPagina };
}

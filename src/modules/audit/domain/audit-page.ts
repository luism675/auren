/** Tramo de filas que pide una página. */
export interface RangoFilas {
  skip: number;
  take: number;
}

/** Filas de la página y total de lo filtrado sobre toda la tabla. */
export interface PaginaFilas<T> {
  items: T[];
  total: number;
}

/** Día calendario: inicio incluido, fin excluido. */
export interface RangoDia {
  desde: Date;
  hasta: Date;
}

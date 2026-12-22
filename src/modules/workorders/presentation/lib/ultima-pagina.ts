/** Última página con datos; una lista vacía tiene una sola página. */
export function ultimaPagina(total: number, porPagina: number): number {
  return Math.max(1, Math.ceil(total / porPagina));
}

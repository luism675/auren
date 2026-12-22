/** Última página con datos si la pedida quedó fuera de rango (p. ej., tras archivar un cliente). */
export function ajustarPagina(pagina: number, total: number, porPagina: number): number {
  return Math.min(Math.max(1, pagina), Math.max(1, Math.ceil(total / porPagina)));
}

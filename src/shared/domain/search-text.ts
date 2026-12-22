/** Normaliza un texto para buscar: sin tildes, en minúsculas y con espacios simples. */
export function normalizarBusqueda(valor: string): string {
  return valor
    .trim()
    .replace(/\s+/g, " ")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();
}

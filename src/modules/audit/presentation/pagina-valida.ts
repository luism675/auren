import type { ListaPaginada } from "@/shared/application/pagination";

/**
 * Página a la que hay que volver cuando la pedida quedó fuera de rango
 * (por ejemplo, porque ahora hay menos registros); `null` si la pedida es válida.
 */
export function paginaDeRegreso(
  lista: Omit<ListaPaginada<unknown>, "items"> | undefined,
): number | null {
  if (!lista) return null;
  const ultima = Math.max(1, Math.ceil(lista.total / lista.porPagina));
  return lista.pagina > ultima ? ultima : null;
}

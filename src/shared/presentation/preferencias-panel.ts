/** Preferencias visuales del panel. Viven en cookies para que el servidor pinte el estado correcto sin parpadeo. */
export type Tema = "claro" | "oscuro";

export const COOKIE_TEMA = "auren_tema";
export const COOKIE_SIDEBAR = "auren_sidebar";

const UN_ANIO_SEGUNDOS = 60 * 60 * 24 * 365;

export function leerTema(valor?: string): Tema {
  return valor === "oscuro" ? "oscuro" : "claro";
}

export function leerSidebarOculto(valor?: string): boolean {
  return valor === "oculto";
}

export function guardarPreferencia(
  nombre: typeof COOKIE_TEMA | typeof COOKIE_SIDEBAR,
  valor: string,
): void {
  document.cookie = `${nombre}=${valor}; Path=/; Max-Age=${UN_ANIO_SEGUNDOS}; SameSite=Lax`;
}

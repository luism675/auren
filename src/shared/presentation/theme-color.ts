const HEX_COLOR_REGEX = /^#[0-9A-Fa-f]{6}$/;

export const COLOR_PRIMARIO_DEFAULT = "#0F3D2E";

function canalLineal(canal8Bit: number): number {
  const srgb = canal8Bit / 255;
  return srgb <= 0.03928 ? srgb / 12.92 : ((srgb + 0.055) / 1.055) ** 2.4;
}

function luminanciaRelativa(hex: string): number {
  const r = Number.parseInt(hex.slice(1, 3), 16);
  const g = Number.parseInt(hex.slice(3, 5), 16);
  const b = Number.parseInt(hex.slice(5, 7), 16);
  return 0.2126 * canalLineal(r) + 0.7152 * canalLineal(g) + 0.0722 * canalLineal(b);
}

function ratioContraste(l1: number, l2: number): number {
  const mayor = Math.max(l1, l2);
  const menor = Math.min(l1, l2);
  return (mayor + 0.05) / (menor + 0.05);
}

/** Normaliza un hex #RRGGBB o devuelve el color institucional por defecto. */
export function normalizarColorHex(hex?: string | null): string {
  if (!hex) return COLOR_PRIMARIO_DEFAULT;
  const limpio = hex.trim().toUpperCase();
  return HEX_COLOR_REGEX.test(limpio) ? limpio : COLOR_PRIMARIO_DEFAULT;
}

/** Calcula el color primario y su tinta accesible (WCAG 2.2) para el tema del panel. */
export function calcularVariablesTema(colorPrimario?: string | null): {
  fondo: string;
  texto: "#FFFFFF" | "#111A16";
} {
  const fondo = normalizarColorHex(colorPrimario);
  const lumFondo = luminanciaRelativa(fondo);
  const lumBlanco = luminanciaRelativa("#FFFFFF");
  const lumOscuro = luminanciaRelativa("#111A16");

  const ratioBlanco = ratioContraste(lumFondo, lumBlanco);
  const ratioOscuro = ratioContraste(lumFondo, lumOscuro);
  const texto = ratioBlanco >= ratioOscuro ? "#FFFFFF" : "#111A16";

  return { fondo, texto };
}

/** Construye CSS seguro de variables :root a partir de valores hex sanitizados. */
export function construirCssVariablesTema(colorPrimario?: string | null): string {
  const { fondo, texto } = calcularVariablesTema(colorPrimario);
  return `:root{--primary:${fondo};--primary-foreground:${texto};--ring:${fondo};}`;
}

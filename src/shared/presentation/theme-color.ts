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

/** Superficie oscura más clara sobre la que aparece el color de marca (--surface-subtle en oscuro). */
const SUPERFICIE_OSCURA = "#252C29";
const CONTRASTE_AA = 4.5;

export function contrasteHex(a: string, b: string): number {
  return ratioContraste(luminanciaRelativa(a), luminanciaRelativa(b));
}

function tintaSobre(fondo: string): "#FFFFFF" | "#111A16" {
  return contrasteHex(fondo, "#FFFFFF") >= contrasteHex(fondo, "#111A16") ? "#FFFFFF" : "#111A16";
}

/** Sube la luminosidad HSL, sin tocar el tono, hasta que la marca se lea (AA) en modo oscuro. */
export function aclararParaOscuro(hex: string): string {
  if (contrasteHex(hex, SUPERFICIE_OSCURA) >= CONTRASTE_AA) return hex;

  const r = Number.parseInt(hex.slice(1, 3), 16) / 255;
  const g = Number.parseInt(hex.slice(3, 5), 16) / 255;
  const b = Number.parseInt(hex.slice(5, 7), 16) / 255;
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const delta = max - min;
  const luz = (max + min) / 2;
  const saturacion = delta === 0 ? 0 : delta / (1 - Math.abs(2 * luz - 1));
  let tono = 0;
  if (delta !== 0) {
    if (max === r) tono = ((g - b) / delta + 6) % 6;
    else if (max === g) tono = (b - r) / delta + 2;
    else tono = (r - g) / delta + 4;
  }

  const aHex = (l: number) => {
    const amplitud = saturacion * Math.min(l, 1 - l);
    const canal = (n: number) => {
      const k = (n + tono * 2) % 12;
      const valor = l - amplitud * Math.max(-1, Math.min(k - 3, 9 - k, 1));
      return Math.round(valor * 255).toString(16).padStart(2, "0");
    };
    return `#${canal(0)}${canal(8)}${canal(4)}`.toUpperCase();
  };

  for (let l = luz; l < 1; l += 0.01) {
    const candidato = aHex(l);
    if (contrasteHex(candidato, SUPERFICIE_OSCURA) >= CONTRASTE_AA) return candidato;
  }
  return "#FFFFFF";
}

/** Construye CSS seguro con el color de marca para ambos temas a partir de valores hex sanitizados. */
export function construirCssVariablesTema(colorPrimario?: string | null): string {
  const marca = normalizarColorHex(colorPrimario);
  const oscuro = aclararParaOscuro(marca);
  return (
    `:root{--primary:${marca};--primary-foreground:${tintaSobre(marca)};--ring:${marca};` +
    `--marca:${marca};--marca-foreground:${tintaSobre(marca)};}` +
    `:root:has([data-tema="oscuro"]){--primary:${oscuro};--primary-foreground:${tintaSobre(oscuro)};--ring:${oscuro};}`
  );
}

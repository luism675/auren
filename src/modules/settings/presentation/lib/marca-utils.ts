import { formatFechaHora } from "@/shared/presentation/format";

export const HEX_COLOR_REGEX = /^#[0-9A-Fa-f]{6}$/;
export const COLOR_DEFAULT = "#0F3D2E";
const MIN_VALID_EPOCH_MS = 86_400_000; // > 1970-01-02T00:00:00.000Z

const DIAS_FORMATTER = new Intl.NumberFormat("es-CO", {
  maximumFractionDigits: 0,
});

const PLURAL_ES = new Intl.PluralRules("es-CO");

const SUFIJOS_EMPRESA = new Set([
  "S.A.S.",
  "SAS",
  "S.A.S",
  "S.A.",
  "SA",
  "LTDA",
  "LTDA.",
  "CIA",
  "CIA.",
  "E.U.",
  "EU",
]);

const PALABRAS_IGNORADAS = new Set(["DE", "DEL", "LA", "LAS", "LOS", "Y", "&", "-"]);

const GRAPHEME_SEGMENTER =
  typeof Intl !== "undefined" && typeof Intl.Segmenter === "function"
    ? new Intl.Segmenter("es-CO", { granularity: "grapheme" })
    : null;

function primerGrafemaLetra(texto: string): string {
  const segmentos = GRAPHEME_SEGMENTER
    ? Array.from(GRAPHEME_SEGMENTER.segment(texto), (s) => s.segment)
    : Array.from(texto);

  const letra = segmentos.find((seg) => /\p{L}|\p{N}/u.test(seg));
  return letra ?? segmentos[0] ?? "";
}

/** Extrae iniciales seguras ante grafemas Unicode, emojis y razones sociales colombianas. */
export function obtenerIniciales(nombre: string): string {
  const palabras = nombre
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .filter((palabra) => {
      const upper = palabra.toUpperCase();
      return (
        /\p{L}|\p{N}/u.test(palabra) &&
        !SUFIJOS_EMPRESA.has(upper) &&
        !PALABRAS_IGNORADAS.has(upper)
      );
    });

  if (palabras.length === 0) {
    const fallback = primerGrafemaLetra(nombre.trim());
    return fallback ? fallback.toUpperCase() : "AU";
  }

  const primera = primerGrafemaLetra(palabras[0] ?? "");
  if (palabras.length === 1) {
    const segmentos = GRAPHEME_SEGMENTER
      ? Array.from(GRAPHEME_SEGMENTER.segment(palabras[0] ?? ""), (s) => s.segment)
      : Array.from(palabras[0] ?? "");
    const letras = segmentos.filter((seg) => /\p{L}|\p{N}/u.test(seg));
    const segunda = letras[1] ?? "";
    return `${primera}${segunda}`.toUpperCase() || "AU";
  }

  const segunda = primerGrafemaLetra(palabras[1] ?? "");
  return `${primera}${segunda}`.toUpperCase() || "AU";
}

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

export function normalizarHexMarca(colorPrimario: string): string {
  const limpio = colorPrimario.trim().toUpperCase();
  return HEX_COLOR_REGEX.test(limpio) ? limpio : COLOR_DEFAULT;
}

export interface ContrasteMarca {
  fondo: string;
  texto: "#FFFFFF" | "#111A16";
  ratio: number;
  cumpleAA: boolean;
  ratioSobreBlanco: number;
  legibleSobreFondoClaro: boolean;
}

/** Calcula color de tinta accesible (WCAG 2.2) sobre el color primario y su contraste en blanco. */
export function calcularContrasteMarca(colorPrimario: string): ContrasteMarca {
  const fondo = normalizarHexMarca(colorPrimario);
  const lumFondo = luminanciaRelativa(fondo);
  const lumBlanco = luminanciaRelativa("#FFFFFF");
  const lumOscuro = luminanciaRelativa("#111A16");

  const ratioBlanco = ratioContraste(lumFondo, lumBlanco);
  const ratioOscuro = ratioContraste(lumFondo, lumOscuro);
  const texto = ratioBlanco >= ratioOscuro ? "#FFFFFF" : "#111A16";
  const ratio = Math.max(ratioBlanco, ratioOscuro);

  return {
    fondo,
    texto,
    ratio,
    cumpleAA: ratio >= 4.5,
    ratioSobreBlanco: ratioBlanco,
    legibleSobreFondoClaro: ratioBlanco >= 3,
  };
}

export function formatearActualizacion(iso: string | null | undefined): string {
  if (!iso) return "Sin fecha registrada";
  const date = new Date(iso);
  if (Number.isNaN(date.getTime()) || date.getTime() <= MIN_VALID_EPOCH_MS) {
    return "Sin fecha registrada";
  }
  return formatFechaHora(iso);
}

export function formatearVigenciaDias(dias: number): string {
  const seguro = Number.isFinite(dias) && dias >= 1 ? Math.round(dias) : 1;
  const regla = PLURAL_ES.select(seguro);
  return `${DIAS_FORMATTER.format(seguro)} ${regla === "one" ? "día" : "días"}`;
}

export function urlExternaSegura(url: string | null | undefined): string | null {
  const limpia = url?.trim();
  if (!limpia) return null;
  try {
    const parsed = new URL(limpia);
    if (parsed.protocol === "http:" || parsed.protocol === "https:") {
      return parsed.toString();
    }
    return null;
  } catch {
    return null;
  }
}

/** Trunca URLs largas en el centro para conservar dominio y ruta final diferenciadora. */
export function truncarUrlMedio(url: string, max = 46): string {
  const limpia = url.trim();
  if (limpia.length <= max) return limpia;
  const inicio = Math.max(16, Math.floor((max - 1) * 0.58));
  const fin = Math.max(10, max - inicio - 1);
  return `${limpia.slice(0, inicio)}…${limpia.slice(-fin)}`;
}

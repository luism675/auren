import {
  BARRIOS_BASE_POR_MUNICIPIO,
  CORREGIMIENTOS_COLOMBIA,
  MUNICIPIOS_COLOMBIA,
  type CorregimientoColombia,
  type MunicipioColombia,
} from "./colombia-catalog";

export {
  BARRIOS_BASE_POR_MUNICIPIO,
  CORREGIMIENTOS_COLOMBIA,
  MUNICIPIOS_COLOMBIA,
  type CorregimientoColombia,
  type MunicipioColombia,
};

const CONECTORES = new Set(["de", "del", "la", "las", "el", "los", "y", "en", "a"]);

/** Clave comparable sin tildes, minúsculas y con espacios colapsados. */
export function normalizarClaveTexto(valor: string): string {
  return valor
    .trim()
    .replace(/\s+/g, " ")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();
}

/** Limpia espacios y convierte a Title Case en español si venía todo en minúsculas o mayúsculas. */
export function normalizarNombreLugar(valor: string): string {
  const limpio = valor.trim().replace(/\s+/g, " ");
  if (!limpio) return "";
  const esTodoIgual =
    limpio === limpio.toLocaleLowerCase("es-CO") || limpio === limpio.toLocaleUpperCase("es-CO");
  if (!esTodoIgual) return limpio;

  return limpio
    .toLocaleLowerCase("es-CO")
    .split(" ")
    .map((palabra, index) => {
      if (index > 0 && CONECTORES.has(palabra)) return palabra;
      return palabra.charAt(0).toLocaleUpperCase("es-CO") + palabra.slice(1);
    })
    .join(" ");
}

const ALIAS_MUNICIPIOS: Readonly<Record<string, string>> = {
  "bogota d.c.": "Bogotá",
  "bogota dc": "Bogotá",
  "santafe de bogota": "Bogotá",
  "cartagena de indias": "Cartagena",
  "santiago de cali": "Cali",
  "don matias": "Donmatías",
  "santafe de antioquia": "Santa Fe de Antioquia",
};

const INDICE_MUNICIPIOS = new Map<string, string>();
for (const m of MUNICIPIOS_COLOMBIA) {
  const clave = normalizarClaveTexto(m.nombre);
  if (!INDICE_MUNICIPIOS.has(clave)) {
    INDICE_MUNICIPIOS.set(clave, m.nombre);
  }
}

const INDICE_CORREGIMIENTOS = new Map<string, CorregimientoColombia>(
  CORREGIMIENTOS_COLOMBIA.map((c) => [normalizarClaveTexto(c.nombre), c] as const),
);

/** Devuelve el nombre canónico del municipio si pertenece al catálogo de Colombia. */
export function resolverMunicipioCanonico(valor: string): string | null {
  const clave = normalizarClaveTexto(valor);
  if (!clave) return null;
  return INDICE_MUNICIPIOS.get(clave) ?? ALIAS_MUNICIPIOS[clave] ?? null;
}

/** Resuelve un corregimiento conocido a su municipio padre y nombre canónico. */
export function resolverCorregimiento(valor: string): CorregimientoColombia | null {
  const clave = normalizarClaveTexto(valor);
  if (!clave) return null;
  return INDICE_CORREGIMIENTOS.get(clave) ?? null;
}

/** Une corregimientos del municipio, barrios base y los guardados por el equipo sin duplicados. */
export function obtenerBarriosSugeridos(
  municipio: string,
  existentes: readonly string[] = [],
): string[] {
  const canonico = resolverMunicipioCanonico(municipio);
  const corregimientos = canonico
    ? CORREGIMIENTOS_COLOMBIA.filter((c) => c.municipio === canonico).map((c) => c.nombre)
    : [];
  const base = canonico ? (BARRIOS_BASE_POR_MUNICIPIO[canonico] ?? []) : [];
  const porClave = new Map<string, string>();

  for (const item of [...corregimientos, ...base, ...existentes]) {
    const limpio = item.trim().replace(/\s+/g, " ");
    if (!limpio) continue;
    const clave = normalizarClaveTexto(limpio);
    if (!porClave.has(clave)) {
      porClave.set(clave, limpio);
    }
  }

  return [...porClave.values()].sort((a, b) => a.localeCompare(b, "es"));
}

/** Normaliza un barrio y lo unifica al nombre canónico si coincide sin tildes ni mayúsculas. */
export function normalizarBarrio(
  valor: string,
  municipio: string,
  existentes: readonly string[] = [],
): string | null {
  const limpio = valor.trim().replace(/\s+/g, " ");
  if (!limpio) return null;

  const clave = normalizarClaveTexto(limpio);
  const sugeridos = obtenerBarriosSugeridos(municipio, existentes);
  const coincidencia = sugeridos.find((item) => normalizarClaveTexto(item) === clave);
  if (coincidencia) return coincidencia;

  return normalizarNombreLugar(limpio);
}

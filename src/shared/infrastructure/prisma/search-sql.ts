import { normalizarBusqueda } from "@/shared/domain/search-text";
import { Prisma } from "./generated/client";

const MINUSCULAS = [..."áàäâãåéèëêíìïîóòöôõúùüûñç"];
const CON_TILDE = [...MINUSCULAS, ...MINUSCULAS.map((c) => c.toUpperCase())].join("");
const SIN_TILDE = [...CON_TILDE].map(normalizarBusqueda).join("");

/** Expresión SQL equivalente a `normalizarBusqueda`. Es lenta: úsala para agrupar, no para buscar. */
export function columnaNormalizada(columna: Prisma.Sql): Prisma.Sql {
  return Prisma.sql`lower(translate(coalesce(${columna}, ''), ${CON_TILDE}, ${SIN_TILDE}))`;
}

function claseDe(letra: string): string {
  if (letra === " ") return " +";
  const variantes = [letra, ...MINUSCULAS.filter((c) => normalizarBusqueda(c) === letra)];
  const todas = [...new Set(variantes.flatMap((c) => [c, c.toUpperCase()]))];
  if (todas.length > 1) return `[${todas.join("")}]`;
  return /[a-z0-9]/i.test(letra) || letra.charCodeAt(0) > 127 ? letra : `\\${letra}`;
}

/**
 * Patrón de PostgreSQL (`~`) que encuentra el texto sin distinguir tildes ni mayúsculas.
 * Equivale a buscar sobre `columnaNormalizada`, pero evita normalizar cada fila.
 */
export function patronSinTildes(texto: string): string {
  return [...normalizarBusqueda(texto)].map(claseDe).join("");
}

/** Condición "la columna contiene el texto", sin tildes ni mayúsculas; `%`, `_` y `.` son literales. */
export function contieneTexto(columna: Prisma.Sql, texto: string): Prisma.Sql {
  return Prisma.sql`coalesce(${columna}, '') ~ ${patronSinTildes(texto)}`;
}

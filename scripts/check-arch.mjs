#!/usr/bin/env node
/**
 * Harness de arquitectura.
 *
 * Verifica lo que ESLint no puede ver: que las capas existan, que cada caso de
 * uso tenga su test y que los nombres respeten la convención.
 *
 * Uso: node scripts/check-arch.mjs
 */

import { existsSync, readdirSync, readFileSync } from "node:fs";
import { basename, join, relative, sep } from "node:path";

const ROOT = process.cwd();
const MODULES_DIR = join(ROOT, "src", "modules");

const CAPAS_OBLIGATORIAS = ["domain", "application"];
const ARCHIVOS_RAIZ_BACKEND = new Set([
  "contracts.ts",
  "server.ts",
  "index.ts",
  "composition.ts",
]);

/** Palabras en español que no pueden aparecer en un nombre de archivo backend. */
const PALABRAS_ES = new Set([
  "servicio", "servicios", "cliente", "clientes", "orden", "ordenes",
  "cobro", "cobros", "usuario", "usuarios", "sesion", "sesiones",
  "referido", "referidos", "valoracion", "valoraciones", "certificado",
  "certificados", "configuracion", "auditoria", "retencion", "empleado",
  "empleados", "pago", "pagos", "crear", "actualizar", "listar", "obtener",
  "eliminar", "desactivar", "activar", "registrar", "marcar", "atender",
  "gestionar", "detalle", "nuevo", "nueva", "nuevos", "nuevas", "filtros",
  "resumen",
]);

const errores = [];

function falla(archivo, regla, mensaje) {
  errores.push({ archivo: relative(ROOT, archivo), regla, mensaje });
}

function listar(dir) {
  if (!existsSync(dir)) return [];
  const salida = [];
  for (const entrada of readdirSync(dir, { withFileTypes: true })) {
    const ruta = join(dir, entrada.name);
    if (entrada.isDirectory()) salida.push(...listar(ruta));
    else if (/\.(ts|tsx)$/.test(entrada.name)) salida.push(ruta);
  }
  return salida;
}

function leer(archivo) {
  return readFileSync(archivo, "utf8");
}

const slices = readdirSync(MODULES_DIR, { withFileTypes: true })
  .filter((entrada) => entrada.isDirectory())
  .map((entrada) => entrada.name)
  .sort();

// R1 — Toda slice con server.ts necesita dominio, aplicación y composición.
for (const slice of slices) {
  const dir = join(MODULES_DIR, slice);
  const archivos = listar(dir);
  const tieneServer = archivos.some((f) => relative(dir, f) === "server.ts");
  if (!tieneServer) continue;

  for (const capa of CAPAS_OBLIGATORIAS) {
    const existe = archivos.some((f) => relative(dir, f).startsWith(`${capa}${sep}`));
    if (!existe) {
      falla(dir, "R1", `tiene server.ts pero le falta ${capa}/`);
    }
  }

  if (!archivos.some((f) => relative(dir, f) === "composition.ts")) {
    falla(dir, "R1", "tiene server.ts pero le falta composition.ts");
  }
}

// R2 — Cada caso de uso (clase con `async ejecutar`) tiene su test hermano.
for (const slice of slices) {
  for (const archivo of listar(join(MODULES_DIR, slice, "application"))) {
    if (archivo.endsWith(".test.ts")) continue;
    if (!/async\s+ejecutar\s*\(/.test(leer(archivo))) continue;

    const test = archivo.replace(/\.ts$/, ".test.ts");
    if (!existsSync(test)) {
      falla(archivo, "R2", "caso de uso sin test hermano");
    }
  }
}

// R3 — Backend en inglés, presentación en kebab-case.
for (const slice of slices) {
  const dir = join(MODULES_DIR, slice);

  for (const archivo of listar(dir)) {
    const partes = relative(dir, archivo).split(sep);
    const carpeta = partes[0] ?? "";
    const nombre = basename(archivo);
    const esBackend =
      CAPAS_OBLIGATORIAS.includes(carpeta) ||
      carpeta === "infrastructure" ||
      (partes.length === 1 && ARCHIVOS_RAIZ_BACKEND.has(nombre));

    if (esBackend) {
      const tokens = nombre.replace(/\.(ts|tsx)$/, "").split("-");
      const enEspanol = tokens.filter((token) => PALABRAS_ES.has(token));
      if (enEspanol.length > 0) {
        falla(
          archivo,
          "R3",
          `nombre backend en español (${enEspanol.join(", ")}): usá inglés`,
        );
      }
      continue;
    }

    const esPresentacion = carpeta === "presentation" || nombre === "ui.ts";
    if (esPresentacion && !/^[a-z0-9]+(-[a-z0-9]+)*\.(ts|tsx)$/.test(nombre)) {
      falla(archivo, "R3", "nombre de presentación fuera de kebab-case");
    }
  }
}

// R4 — El handler HTTP no decide reglas de negocio.
for (const slice of slices) {
  const server = join(MODULES_DIR, slice, "server.ts");
  if (!existsSync(server)) continue;

  for (const match of leer(server).matchAll(/throw new (\w+)/g)) {
    if (match[1] !== "UnauthorizedError") {
      falla(server, "R4", `throw ${match[1]} en el handler: la regla va en el caso de uso`);
    }
  }
}

if (errores.length === 0) {
  console.log("✓ Arquitectura OK");
  process.exit(0);
}

console.error(`\n✗ ${errores.length} violación(es) de arquitectura\n`);

for (const error of errores) {
  console.error(`  [${error.regla}] ${error.archivo}`);
  console.error(`         ${error.mensaje}`);
}

console.error("\nReglas: R1 capas · R2 tests · R3 nombres · R4 handlers\n");
process.exit(1);

import { AsyncLocalStorage } from "node:async_hooks";
import { PrismaPg } from "@prisma/adapter-pg";
import { Prisma, PrismaClient } from "./generated/client";

const PRISMA_STATE_KEY = "__aurenPrismaState";
const PRISMA_TX_KEY = "__aurenPrismaTx";

interface PrismaCachedState {
  fingerprint: string;
  client: PrismaClient;
}

function buildSchemaFingerprint(): string {
  return Object.entries(Prisma)
    .filter(
      ([clave, valor]) =>
        clave.endsWith("ScalarFieldEnum") && Boolean(valor) && typeof valor === "object",
    )
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([clave, valor]) => `${clave}:${Object.keys(valor as object).sort().join(",")}`)
    .join("|");
}

const globalForPrisma = globalThis as unknown as {
  [PRISMA_STATE_KEY]?: PrismaCachedState;
  [PRISMA_TX_KEY]?: AsyncLocalStorage<Prisma.TransactionClient>;
};

const currentFingerprint = buildSchemaFingerprint();
const cached = globalForPrisma[PRISMA_STATE_KEY];

if (cached && cached.fingerprint !== currentFingerprint) {
  void cached.client.$disconnect().catch(() => {});
}

const cliente =
  cached && cached.fingerprint === currentFingerprint
    ? cached.client
    : new PrismaClient({
        adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL }),
      });

if (process.env.NODE_ENV !== "production") {
  globalForPrisma[PRISMA_STATE_KEY] = { fingerprint: currentFingerprint, client: cliente };
}

// Global: Next puede cargar este módulo más de una vez y todas las copias deben ver la misma transacción.
const transaccionActiva = (globalForPrisma[PRISMA_TX_KEY] ??= new AsyncLocalStorage());

/** Cliente de Prisma. Dentro de `ejecutarEnTransaccion`, todas las consultas usan esa transacción. */
export const prisma: PrismaClient = new Proxy(cliente, {
  get(base, propiedad) {
    const tx = transaccionActiva.getStore();
    if (tx && propiedad === "$transaction") {
      return (trabajo: unknown) => {
        if (typeof trabajo !== "function") {
          throw new Error("Dentro de una transacción solo se admite $transaction con función");
        }
        return trabajo(tx);
      };
    }
    const origen = tx ?? base;
    const valor: unknown = Reflect.get(origen, propiedad);
    return typeof valor === "function" ? valor.bind(origen) : valor;
  },
});

/** Ejecuta el trabajo en una transacción; si ya hay una activa, se une a ella. */
export function ejecutarEnTransaccion<T>(trabajo: () => Promise<T>): Promise<T> {
  if (transaccionActiva.getStore()) return trabajo();
  return cliente.$transaction((tx) => transaccionActiva.run(tx, trabajo), { timeout: 10_000 });
}

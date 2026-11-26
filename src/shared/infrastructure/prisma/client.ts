import { PrismaPg } from "@prisma/adapter-pg";
import { Prisma, PrismaClient } from "./generated/client";

const PRISMA_STATE_KEY = "__aurenPrismaState";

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
};

const currentFingerprint = buildSchemaFingerprint();
const cached = globalForPrisma[PRISMA_STATE_KEY];

if (cached && cached.fingerprint !== currentFingerprint) {
  void cached.client.$disconnect().catch(() => {});
}

export const prisma =
  cached && cached.fingerprint === currentFingerprint
    ? cached.client
    : new PrismaClient({
        adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL }),
      });

if (process.env.NODE_ENV !== "production") {
  globalForPrisma[PRISMA_STATE_KEY] = { fingerprint: currentFingerprint, client: prisma };
}

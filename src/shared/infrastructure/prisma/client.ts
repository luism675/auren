import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "./generated/client";

const PRISMA_SCHEMA_KEY = "__aurenPrismaClient_v2";

const globalForPrisma = globalThis as unknown as {
  [PRISMA_SCHEMA_KEY]?: PrismaClient;
};

export const prisma =
  globalForPrisma[PRISMA_SCHEMA_KEY] ??
  new PrismaClient({
    adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL }),
  });

if (process.env.NODE_ENV !== "production") {
  globalForPrisma[PRISMA_SCHEMA_KEY] = prisma;
}

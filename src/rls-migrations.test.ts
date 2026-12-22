import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

const PRISMA_DIR = join(process.cwd(), "prisma");
const MIGRATIONS_DIR = join(PRISMA_DIR, "migrations");

const sql = readdirSync(MIGRATIONS_DIR, { withFileTypes: true })
  .filter((entry) => entry.isDirectory())
  .map((entry) => entry.name)
  .sort()
  .map((name) => readFileSync(join(MIGRATIONS_DIR, name, "migration.sql"), "utf8"))
  .join("\n")
  .replace(/--.*$/gm, "");

/** Tablas vigentes tras aplicar todas las migraciones, con su estado de RLS. */
function tablesAfterMigrations(): Map<string, boolean> {
  const tables = new Map<string, boolean>();
  const statement =
    /CREATE TABLE (?:IF NOT EXISTS )?"(\w+)"|DROP TABLE (?:IF EXISTS )?"(\w+)"|ALTER TABLE "(\w+)"\s+(?:(ENABLE|DISABLE) ROW LEVEL SECURITY|RENAME TO "(\w+)")/gi;
  for (const [, created, dropped, altered, rls, renamed] of sql.matchAll(statement)) {
    if (created) tables.set(created, false);
    if (dropped) tables.delete(dropped);
    if (altered && rls) tables.set(altered, rls.toUpperCase() === "ENABLE");
    if (altered && renamed) {
      tables.set(renamed, tables.get(altered) ?? false);
      tables.delete(altered);
    }
  }
  return tables;
}

describe("RLS en las migraciones", () => {
  const tables = tablesAfterMigrations();

  it("activa ROW LEVEL SECURITY en toda tabla creada, incluidas las de unión", () => {
    const withoutRls = [...tables].filter(([, enabled]) => !enabled).map(([name]) => name);
    expect(withoutRls).toEqual([]);
  });

  it("cubre todos los modelos de schema.prisma", () => {
    const schema = readFileSync(join(PRISMA_DIR, "schema.prisma"), "utf8");
    const models = [...schema.matchAll(/^model (\w+) \{([\s\S]*?)^\}/gm)].map(
      ([, name, body]) => body?.match(/@@map\("(\w+)"\)/)?.[1] ?? name,
    );
    expect(models.length).toBeGreaterThan(0);
    expect(models.filter((table) => !table || !tables.get(table))).toEqual([]);
  });
});

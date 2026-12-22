import { describe, expect, it } from "vitest";
import { ForbiddenError } from "@/shared/domain/errors";
import { InMemoryLogAuditoriaRepository } from "../infrastructure/in-memory-audit-repository";
import { ADMIN, logDePrueba, PRIMERA_PAGINA, SIN_PERMISO } from "./audit-test-data";
import { ListarLogsAuditoria } from "./list-audit-logs";

async function preparar(logs: ReturnType<typeof logDePrueba>[]) {
  const repo = new InMemoryLogAuditoriaRepository();
  for (const log of logs) await repo.guardar(log);
  return new ListarLogsAuditoria(repo);
}

const ORDEN = logDePrueba({
  id: "log-2",
  fechaEn: "2026-11-21T15:00:00.000Z",
  usuarioNombre: "Carlos Ramírez",
  usuarioRol: "TECNICO",
  accion: "ESTADO",
  modulo: "ordenes",
});

describe("ListarLogsAuditoria", () => {
  it("rechaza a quien no es administrador", async () => {
    const uc = await preparar([]);
    for (const actor of SIN_PERMISO) {
      await expect(uc.ejecutar({}, PRIMERA_PAGINA, actor)).rejects.toBeInstanceOf(ForbiddenError);
    }
  });

  it("combina rol, acción, módulo y búsqueda sin tildes", async () => {
    const uc = await preparar([logDePrueba(), ORDEN]);

    const lista = await uc.ejecutar(
      { rol: "TECNICO", accion: "ESTADO", modulo: "ordenes", q: "ramirez" },
      PRIMERA_PAGINA,
      ADMIN,
    );
    expect(lista).toMatchObject({ total: 1, pagina: 1, porPagina: 25 });
    expect(lista.items[0]?.id).toBe("log-2");

    const ninguno = await uc.ejecutar({ rol: "ADMIN", modulo: "ordenes" }, PRIMERA_PAGINA, ADMIN);
    expect(ninguno.total).toBe(0);
  });

  it("filtra por los módulos configuracion, retencion y portal", async () => {
    const modulos = ["configuracion", "retencion", "portal"] as const;
    const uc = await preparar(modulos.map((modulo) => logDePrueba({ id: modulo, modulo })));

    for (const modulo of modulos) {
      const { items } = await uc.ejecutar({ modulo }, PRIMERA_PAGINA, ADMIN);
      expect(items.map((log) => log.modulo)).toEqual([modulo]);
    }
  });

  it("encuentra registros más antiguos que los 500 primeros y pagina sin repetir", async () => {
    const base = Date.parse("2026-11-22T14:00:00.000Z");
    const uc = await preparar(
      Array.from({ length: 620 }, (_, i) =>
        logDePrueba({
          id: `log-${String(i).padStart(4, "0")}`,
          fechaEn: new Date(base - Math.floor(i / 2) * 60_000).toISOString(),
          entidadEtiqueta: i === 610 ? "Bodega Única" : "Cliente",
        }),
      ),
    );

    const encontrado = await uc.ejecutar({ q: "bodega unica" }, PRIMERA_PAGINA, ADMIN);
    expect(encontrado.items.map((log) => log.id)).toEqual(["log-0610"]);

    const ids = new Set<string>();
    for (let pagina = 1; pagina <= 7; pagina += 1) {
      const { items, total } = await uc.ejecutar({}, { pagina, porPagina: 100 }, ADMIN);
      expect(total).toBe(620);
      items.forEach((log) => ids.add(log.id));
    }
    expect(ids.size).toBe(620);
  });

  it("fuera de rango devuelve la página vacía con el total real", async () => {
    const uc = await preparar([logDePrueba(), ORDEN]);
    const lista = await uc.ejecutar({}, { pagina: 9, porPagina: 25 }, ADMIN);
    expect(lista).toEqual({ items: [], total: 2, pagina: 9, porPagina: 25 });
  });
});

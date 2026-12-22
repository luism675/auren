import { describe, expect, it } from "vitest";
import { ForbiddenError } from "@/shared/domain/errors";
import { InMemorySesionActividadRepository } from "../infrastructure/in-memory-audit-repository";
import { ADMIN, PRIMERA_PAGINA, relojFijo, sesionDePrueba, SIN_PERMISO } from "./audit-test-data";
import { ListarUsuariosConSesiones } from "./list-session-users";

async function preparar() {
  const repo = new InMemorySesionActividadRepository();
  await repo.guardar(sesionDePrueba());
  await repo.guardar(
    sesionDePrueba({
      id: "ses-0",
      inicioEn: "2026-11-20T14:00:00.000Z",
      duracionMinutos: 30,
      activa: false,
    }),
  );
  await repo.guardar(
    sesionDePrueba({ id: "ses-2", usuarioId: "u-2", inicioEn: "2026-11-21T14:00:00.000Z" }),
  );
  return new ListarUsuariosConSesiones(repo, relojFijo);
}

describe("ListarUsuariosConSesiones", () => {
  it("rechaza a quien no es administrador", async () => {
    const uc = await preparar();
    for (const actor of SIN_PERMISO) {
      await expect(uc.ejecutar({}, PRIMERA_PAGINA, actor)).rejects.toBeInstanceOf(ForbiddenError);
    }
  });

  it("resume las sesiones de cada usuario y ordena por la última", async () => {
    const uc = await preparar();
    const { items, total } = await uc.ejecutar({}, PRIMERA_PAGINA, ADMIN);

    expect(total).toBe(2);
    expect(items.map((u) => u.usuarioId)).toEqual(["u-1", "u-2"]);
    expect(items[0]).toMatchObject({ sesionesCount: 2, activasCount: 1, minutosTotales: 90 });
    expect(items[0]?.ultimaSesion.id).toBe("ses-1");
  });

  it("cuenta solo las sesiones filtradas y conserva el total fuera de rango", async () => {
    const uc = await preparar();
    const activas = await uc.ejecutar({ soloActivas: true }, PRIMERA_PAGINA, ADMIN);
    expect(activas.items[0]).toMatchObject({ sesionesCount: 1, minutosTotales: 60 });

    const fuera = await uc.ejecutar({}, { pagina: 5, porPagina: 25 }, ADMIN);
    expect(fuera).toEqual({ items: [], total: 2, pagina: 5, porPagina: 25 });
  });
});

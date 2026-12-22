import { describe, expect, it } from "vitest";
import { ForbiddenError } from "@/shared/domain/errors";
import { InMemorySesionActividadRepository } from "../infrastructure/in-memory-audit-repository";
import { ADMIN, PRIMERA_PAGINA, relojFijo, sesionDePrueba, SIN_PERMISO } from "./audit-test-data";
import { ListarSesionesActividad } from "./list-activity-sessions";

async function preparar() {
  const repo = new InMemorySesionActividadRepository();
  await repo.guardar(sesionDePrueba());
  await repo.guardar(
    sesionDePrueba({ id: "ses-0", inicioEn: "2026-11-20T14:00:00.000Z", activa: false }),
  );
  await repo.guardar(sesionDePrueba({ id: "ses-2", usuarioId: "u-2", usuarioRol: "TECNICO" }));
  return new ListarSesionesActividad(repo, relojFijo);
}

describe("ListarSesionesActividad", () => {
  it("rechaza a quien no es administrador", async () => {
    const uc = await preparar();
    for (const actor of SIN_PERMISO) {
      await expect(uc.ejecutar({}, PRIMERA_PAGINA, actor)).rejects.toBeInstanceOf(ForbiddenError);
    }
  });

  it("filtra por usuario, rol y sesiones activas, con las más recientes primero", async () => {
    const uc = await preparar();
    const deUsuario = await uc.ejecutar({ usuarioId: "u-1" }, PRIMERA_PAGINA, ADMIN);
    expect(deUsuario.items.map((s) => s.id)).toEqual(["ses-1", "ses-0"]);

    const activas = await uc.ejecutar(
      { usuarioId: "u-1", soloActivas: true, q: "mejia" },
      PRIMERA_PAGINA,
      ADMIN,
    );
    expect(activas.items.map((s) => s.id)).toEqual(["ses-1"]);

    const tecnicos = await uc.ejecutar({ rol: "TECNICO" }, PRIMERA_PAGINA, ADMIN);
    expect(tecnicos.items.map((s) => s.id)).toEqual(["ses-2"]);
  });

  it("fuera de rango devuelve la página vacía con el total real", async () => {
    const uc = await preparar();
    const lista = await uc.ejecutar({}, { pagina: 4, porPagina: 2 }, ADMIN);
    expect(lista).toEqual({ items: [], total: 3, pagina: 4, porPagina: 2 });
  });
});

import { describe, expect, it } from "vitest";
import { ForbiddenError } from "@/shared/domain/errors";
import { Usuario } from "../domain/user";
import { InMemoryUsuarioRepository } from "../infrastructure/in-memory-user-repository";
import { ListarUsuarios } from "./list-users";

describe("ListarUsuarios", () => {
  it("permite solo a ADMIN listar y filtrar usuarios sin exponer passwordHash", async () => {
    const repo = new InMemoryUsuarioRepository();
    await repo.guardar(
      Usuario.crear({
        id: "u-1",
        nombre: "Carolina",
        apellido: "Mejía",
        email: "carolina@auren.co",
        telefono: "3106678912",
        rol: "ADMIN",
        passwordHash: "hash:secreto",
        createdAt: new Date("2026-11-20T15:00:00.000Z"),
      }),
    );

    const uc = new ListarUsuarios(repo);
    const items = await uc.ejecutar({}, { id: "u-1", rol: "ADMIN" });
    expect(items).toHaveLength(1);
    expect("passwordHash" in (items[0] ?? {})).toBe(false);

    await expect(uc.ejecutar({}, { id: "u-2", rol: "ASESOR" })).rejects.toThrow(ForbiddenError);
  });
});

import { describe, expect, it } from "vitest";
import { ForbiddenError } from "@/shared/domain/errors";
import { Usuario } from "../domain/user";
import { InMemoryUsuarioRepository } from "../infrastructure/in-memory-user-repository";
import { ListarTecnicos } from "./list-technicians";

describe("ListarTecnicos", () => {
  it("permite a ASESOR y ADMIN listar solo técnicos activos; rechaza TECNICO", async () => {
    const repo = new InMemoryUsuarioRepository();
    await repo.guardar(
      Usuario.crear({
        id: "t-1",
        nombre: "Carlos",
        apellido: "Ramírez",
        email: "carlos@auren.co",
        telefono: "3004128890",
        rol: "TECNICO",
        passwordHash: "hash:1",
        createdAt: new Date("2026-11-20T15:00:00.000Z"),
      }),
    );
    const inactivo = Usuario.crear({
      id: "t-2",
      nombre: "Mauricio",
      apellido: "Pineda",
      email: "mauricio@auren.co",
      telefono: null,
      rol: "TECNICO",
      passwordHash: "hash:2",
      createdAt: new Date("2026-11-20T15:00:00.000Z"),
    });
    inactivo.actualizar({ activo: false });
    await repo.guardar(inactivo);

    const uc = new ListarTecnicos(repo);
    const res = await uc.ejecutar({ id: "asesor-1", rol: "ASESOR" });
    expect(res).toEqual([
      { id: "t-1", nombre: "Carlos", apellido: "Ramírez", telefono: "3004128890" },
    ]);

    await expect(uc.ejecutar({ id: "t-1", rol: "TECNICO" })).rejects.toThrow(ForbiddenError);
  });
});

import { describe, expect, it } from "vitest";
import { ForbiddenError, NotFoundError } from "@/shared/domain/errors";
import { Usuario } from "../domain/user";
import { InMemoryUsuarioRepository } from "../infrastructure/in-memory-user-repository";
import { ObtenerUsuario } from "./get-user";

const baseDate = new Date("2026-11-20T15:00:00.000Z");

describe("ObtenerUsuario", () => {
  it("devuelve el DTO del usuario si el actor es ADMIN", async () => {
    const usuarios = new InMemoryUsuarioRepository();
    await usuarios.guardar(
      Usuario.crear({
        id: "u-1",
        nombre: "Carolina",
        apellido: "Mejía",
        email: "carolina@auren.co",
        telefono: "3106678912",
        rol: "ADMIN",
        passwordHash: "hash:secreto",
        createdAt: baseDate,
      }),
    );

    const uc = new ObtenerUsuario(usuarios);
    const dto = await uc.ejecutar("u-1", { id: "admin-1", rol: "ADMIN" });

    expect(dto.id).toBe("u-1");
    expect(dto.email).toBe("carolina@auren.co");
    expect("passwordHash" in dto).toBe(false);
  });

  it("lanza NotFoundError si el usuario no existe", async () => {
    const uc = new ObtenerUsuario(new InMemoryUsuarioRepository());

    await expect(
      uc.ejecutar("inexistente", { id: "admin-1", rol: "ADMIN" }),
    ).rejects.toThrow(NotFoundError);
  });

  it("rechaza roles distintos de ADMIN", async () => {
    const uc = new ObtenerUsuario(new InMemoryUsuarioRepository());

    await expect(
      uc.ejecutar("u-1", { id: "u-2", rol: "ASESOR" }),
    ).rejects.toThrow(ForbiddenError);
  });
});

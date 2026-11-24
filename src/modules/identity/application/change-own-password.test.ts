import { describe, expect, it } from "vitest";
import { NotFoundError, ValidationError } from "@/shared/domain/errors";
import { Usuario } from "../domain/user";
import { InMemoryPasswordHasher } from "../infrastructure/in-memory-password-hasher";
import { InMemoryUsuarioRepository } from "../infrastructure/in-memory-user-repository";
import { CambiarMiPassword } from "./change-own-password";

const baseDate = new Date("2026-11-20T15:00:00.000Z");

describe("CambiarMiPassword", () => {
  it("verifica la contraseña actual y guarda el nuevo hash", async () => {
    const usuarios = new InMemoryUsuarioRepository();
    const hasher = new InMemoryPasswordHasher();

    await usuarios.guardar(
      Usuario.crear({
        id: "u-1",
        nombre: "Carlos",
        apellido: "Ramírez",
        email: "carlos@auren.co",
        telefono: "3004128890",
        rol: "TECNICO",
        passwordHash: await hasher.hashear("ClaveActual123"),
        createdAt: baseDate,
      }),
    );

    const uc = new CambiarMiPassword(usuarios, hasher);
    await uc.ejecutar(
      {
        passwordActual: "ClaveActual123",
        passwordNueva: "NuevaClaveSegura456",
        confirmarPassword: "NuevaClaveSegura456",
      },
      { id: "u-1", rol: "TECNICO" },
    );

    const actualizado = await usuarios.buscarPorId("u-1");
    expect(actualizado?.passwordHash).toBe("hash:NuevaClaveSegura456");
  });

  it("rechaza si la contraseña actual es incorrecta o si el usuario no existe", async () => {
    const usuarios = new InMemoryUsuarioRepository();
    const hasher = new InMemoryPasswordHasher();

    await usuarios.guardar(
      Usuario.crear({
        id: "u-1",
        nombre: "Carolina",
        apellido: "Mejía",
        email: "carolina@auren.co",
        telefono: null,
        rol: "ADMIN",
        passwordHash: await hasher.hashear("ClaveReal123"),
        createdAt: baseDate,
      }),
    );

    const uc = new CambiarMiPassword(usuarios, hasher);

    await expect(
      uc.ejecutar(
        {
          passwordActual: "ClaveIncorrecta999",
          passwordNueva: "NuevaClave123",
          confirmarPassword: "NuevaClave123",
        },
        { id: "u-1", rol: "ADMIN" },
      ),
    ).rejects.toThrow(ValidationError);

    await expect(
      uc.ejecutar(
        {
          passwordActual: "ClaveReal123",
          passwordNueva: "NuevaClave123",
          confirmarPassword: "NuevaClave123",
        },
        { id: "no-existe", rol: "ASESOR" },
      ),
    ).rejects.toThrow(NotFoundError);
  });
});

import { describe, expect, it } from "vitest";
import type { Clock } from "@/shared/application/clock";
import type { IdGenerator } from "@/shared/application/id-generator";
import { ConflictError, ForbiddenError } from "@/shared/domain/errors";
import { InMemoryPasswordHasher } from "../infrastructure/in-memory-password-hasher";
import { InMemoryUsuarioRepository } from "../infrastructure/in-memory-user-repository";
import { CrearUsuario } from "./create-user";

const clock: Clock = { ahora: () => new Date("2026-11-20T15:00:00.000Z") };
const ids: IdGenerator = { nuevo: () => "u-nuevo" };

describe("CrearUsuario", () => {
  it("permite al ADMIN crear empleado con contraseña hasheada sin exponer hash", async () => {
    const usuarios = new InMemoryUsuarioRepository();
    const uc = new CrearUsuario(usuarios, new InMemoryPasswordHasher(), ids, clock);

    const dto = await uc.ejecutar(
      {
        nombre: "Carlos",
        apellido: "Ramírez",
        email: "Carlos@auren.co",
        telefono: "300 412 8890",
        rol: "TECNICO",
        password: "Password123",
      },
      { id: "admin-1", rol: "ADMIN" },
    );

    expect(dto.email).toBe("carlos@auren.co");
    expect(dto.telefono).toBe("3004128890");
    expect("passwordHash" in dto).toBe(false);

    const guardado = await usuarios.buscarPorEmail("carlos@auren.co");
    expect(guardado?.passwordHash).toBe("hash:Password123");
  });

  it("rechaza correos duplicados y roles no administradores", async () => {
    const usuarios = new InMemoryUsuarioRepository();
    const uc = new CrearUsuario(usuarios, new InMemoryPasswordHasher(), ids, clock);

    await expect(
      uc.ejecutar(
        {
          nombre: "Carlos",
          apellido: "Ramírez",
          email: "carlos@auren.co",
          telefono: "",
          rol: "ADMIN",
          password: "Password123",
        },
        { id: "asesor-1", rol: "ASESOR" },
      ),
    ).rejects.toThrow(ForbiddenError);

    await uc.ejecutar(
      {
        nombre: "Carlos",
        apellido: "Ramírez",
        email: "carlos@auren.co",
        telefono: "",
        rol: "TECNICO",
        password: "Password123",
      },
      { id: "admin-1", rol: "ADMIN" },
    );

    await expect(
      uc.ejecutar(
        {
          nombre: "Otro",
          apellido: "Usuario",
          email: "carlos@auren.co",
          telefono: "",
          rol: "ASESOR",
          password: "Password123",
        },
        { id: "admin-1", rol: "ADMIN" },
      ),
    ).rejects.toThrow(ConflictError);
  });
});

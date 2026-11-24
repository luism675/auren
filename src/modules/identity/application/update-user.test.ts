import { describe, expect, it } from "vitest";
import { ConflictError, ForbiddenError, ValidationError } from "@/shared/domain/errors";
import { Sesion } from "../domain/session";
import { Usuario } from "../domain/user";
import { InMemoryPasswordHasher } from "../infrastructure/in-memory-password-hasher";
import { InMemorySesionRepository } from "../infrastructure/in-memory-session-repository";
import { InMemoryUsuarioRepository } from "../infrastructure/in-memory-user-repository";
import { ActualizarUsuario } from "./update-user";

const baseDate = new Date("2026-11-20T15:00:00.000Z");

describe("ActualizarUsuario", () => {
  it("actualiza datos, rehashea contraseña y revoca sesiones al desactivar", async () => {
    const usuarios = new InMemoryUsuarioRepository();
    const sesiones = new InMemorySesionRepository();
    const hasher = new InMemoryPasswordHasher();

    await usuarios.guardar(
      Usuario.crear({
        id: "u-2",
        nombre: "Carlos",
        apellido: "Ramírez",
        email: "carlos@auren.co",
        telefono: "3004128890",
        rol: "TECNICO",
        passwordHash: "hash:Vieja123",
        createdAt: baseDate,
      }),
    );
    await sesiones.guardar(
      Sesion.crear({
        id: "s-2",
        usuarioId: "u-2",
        tokenHash: "sha:tok-2",
        expiraEn: new Date("2026-11-27T15:00:00.000Z"),
      }),
    );

    const uc = new ActualizarUsuario(usuarios, sesiones, hasher);
    const actualizado = await uc.ejecutar(
      "u-2",
      { activo: false, password: "NuevaPassword123" },
      { id: "admin-1", rol: "ADMIN" },
    );

    expect(actualizado.activo).toBe(false);
    const guardado = await usuarios.buscarPorId("u-2");
    expect(guardado?.passwordHash).toBe("hash:NuevaPassword123");
    const sesion = await sesiones.buscarPorId("s-2");
    expect(sesion?.revocada).toBe(true);
  });

  it("impide autodesactivación, autodegradación, correos duplicados y acceso sin ADMIN", async () => {
    const usuarios = new InMemoryUsuarioRepository();
    const sesiones = new InMemorySesionRepository();
    const uc = new ActualizarUsuario(usuarios, sesiones, new InMemoryPasswordHasher());

    await usuarios.guardar(
      Usuario.crear({
        id: "admin-1",
        nombre: "Carolina",
        apellido: "Mejía",
        email: "carolina@auren.co",
        telefono: null,
        rol: "ADMIN",
        passwordHash: "hash:1",
        createdAt: baseDate,
      }),
    );
    await usuarios.guardar(
      Usuario.crear({
        id: "u-2",
        nombre: "Laura",
        apellido: "Arango",
        email: "laura@auren.co",
        telefono: null,
        rol: "ASESOR",
        passwordHash: "hash:2",
        createdAt: baseDate,
      }),
    );

    await expect(
      uc.ejecutar("u-2", { nombre: "X" }, { id: "u-2", rol: "ASESOR" }),
    ).rejects.toThrow(ForbiddenError);

    await expect(
      uc.ejecutar("admin-1", { activo: false }, { id: "admin-1", rol: "ADMIN" }),
    ).rejects.toThrow(ValidationError);

    await expect(
      uc.ejecutar("admin-1", { rol: "ASESOR" }, { id: "admin-1", rol: "ADMIN" }),
    ).rejects.toThrow(ValidationError);

    await expect(
      uc.ejecutar("u-2", { email: "carolina@auren.co" }, { id: "admin-1", rol: "ADMIN" }),
    ).rejects.toThrow(ConflictError);
  });
});

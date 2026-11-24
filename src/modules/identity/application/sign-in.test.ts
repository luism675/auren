import { describe, expect, it } from "vitest";
import type { Clock } from "@/shared/application/clock";
import type { IdGenerator } from "@/shared/application/id-generator";
import type { TokenHasher } from "@/shared/application/token-hasher";
import { ForbiddenError, UnauthorizedError } from "@/shared/domain/errors";
import { Usuario } from "../domain/user";
import { InMemoryPasswordHasher } from "../infrastructure/in-memory-password-hasher";
import { InMemorySesionRepository } from "../infrastructure/in-memory-session-repository";
import { InMemoryTokenGenerator } from "../infrastructure/in-memory-token-generator";
import { InMemoryUsuarioRepository } from "../infrastructure/in-memory-user-repository";
import { EliminarUsuario } from "./delete-user";
import { IniciarSesion } from "./sign-in";

const fixedNow = new Date("2026-11-20T15:00:00.000Z");
const clock: Clock = { ahora: () => fixedNow };
const tokenHasher: TokenHasher = { hashear: (t) => `sha:${t}` };

function makeIds(): IdGenerator {
  let seq = 0;
  return { nuevo: () => `id-${++seq}` };
}

describe("IniciarSesion", () => {
  it("autentica usuario activo, crea sesión hasheada y nunca expone passwordHash", async () => {
    const usuarios = new InMemoryUsuarioRepository();
    const sesiones = new InMemorySesionRepository();
    const hasher = new InMemoryPasswordHasher();
    await usuarios.guardar(
      Usuario.crear({
        id: "u-1",
        nombre: "Carolina",
        apellido: "Mejía",
        email: "carolina@auren.co",
        telefono: "3106678912",
        rol: "ADMIN",
        passwordHash: await hasher.hashear("DemoAuren123"),
        createdAt: fixedNow,
      }),
    );

    const uc = new IniciarSesion(
      usuarios,
      sesiones,
      hasher,
      makeIds(),
      new InMemoryTokenGenerator(),
      tokenHasher,
      clock,
    );

    const res = await uc.ejecutar({ email: "carolina@auren.co", password: "DemoAuren123" });
    expect(res.usuario.email).toBe("carolina@auren.co");
    expect("passwordHash" in res.usuario).toBe(false);
    expect(res.token).toBe("token-test-1");

    const sesionGuardada = await sesiones.buscarPorTokenHash("sha:token-test-1");
    expect(sesionGuardada?.usuarioId).toBe("u-1");
  });

  it("rechaza contraseña incorrecta o correo inexistente con el mismo error", async () => {
    const usuarios = new InMemoryUsuarioRepository();
    const sesiones = new InMemorySesionRepository();
    const hasher = new InMemoryPasswordHasher();
    await usuarios.guardar(
      Usuario.crear({
        id: "u-1",
        nombre: "Carolina",
        apellido: "Mejía",
        email: "carolina@auren.co",
        telefono: null,
        rol: "ADMIN",
        passwordHash: await hasher.hashear("DemoAuren123"),
        createdAt: fixedNow,
      }),
    );

    const uc = new IniciarSesion(
      usuarios,
      sesiones,
      hasher,
      makeIds(),
      new InMemoryTokenGenerator(),
      tokenHasher,
      clock,
    );

    await expect(
      uc.ejecutar({ email: "carolina@auren.co", password: "incorrecta" }),
    ).rejects.toThrow(UnauthorizedError);

    await expect(
      uc.ejecutar({ email: "nadie@auren.co", password: "DemoAuren123" }),
    ).rejects.toThrow(UnauthorizedError);
  });

  it("bloquea usuarios inactivos", async () => {
    const usuarios = new InMemoryUsuarioRepository();
    const sesiones = new InMemorySesionRepository();
    const hasher = new InMemoryPasswordHasher();
    const inactivo = Usuario.crear({
      id: "u-2",
      nombre: "Mauricio",
      apellido: "Pineda",
      email: "mauricio@auren.co",
      telefono: null,
      rol: "TECNICO",
      passwordHash: await hasher.hashear("DemoAuren123"),
      createdAt: fixedNow,
    });
    inactivo.actualizar({ activo: false });
    await usuarios.guardar(inactivo);

    const uc = new IniciarSesion(
      usuarios,
      sesiones,
      hasher,
      makeIds(),
      new InMemoryTokenGenerator(),
      tokenHasher,
      clock,
    );

    await expect(
      uc.ejecutar({ email: "mauricio@auren.co", password: "DemoAuren123" }),
    ).rejects.toThrow(ForbiddenError);
  });

  it("rechaza con UnauthorizedError a usuarios eliminados con soft delete", async () => {
    const usuarios = new InMemoryUsuarioRepository();
    const sesiones = new InMemorySesionRepository();
    const hasher = new InMemoryPasswordHasher();

    await usuarios.guardar(
      Usuario.crear({
        id: "u-3",
        nombre: "Laura",
        apellido: "Arango",
        email: "laura@auren.co",
        telefono: null,
        rol: "ASESOR",
        passwordHash: await hasher.hashear("DemoAuren123"),
        createdAt: fixedNow,
      }),
    );

    const eliminar = new EliminarUsuario(usuarios, sesiones, clock);
    await eliminar.ejecutar("u-3", { permanente: false }, { id: "admin-1", rol: "ADMIN" });

    const uc = new IniciarSesion(
      usuarios,
      sesiones,
      hasher,
      makeIds(),
      new InMemoryTokenGenerator(),
      tokenHasher,
      clock,
    );

    await expect(
      uc.ejecutar({ email: "laura@auren.co", password: "DemoAuren123" }),
    ).rejects.toThrow(new UnauthorizedError("Correo o contraseña incorrectos"));
  });
});

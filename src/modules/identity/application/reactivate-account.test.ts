import { describe, expect, it } from "vitest";
import { ConflictError, UnauthorizedError } from "@/shared/domain/errors";
import { Usuario } from "../domain/user";
import { InMemoryPasswordHasher } from "../infrastructure/in-memory-password-hasher";
import { InMemorySesionRepository } from "../infrastructure/in-memory-session-repository";
import { InMemoryTokenGenerator } from "../infrastructure/in-memory-token-generator";
import { InMemoryUsuarioRepository } from "../infrastructure/in-memory-user-repository";
import { ReactivarCuenta } from "./reactivate-account";

describe("ReactivarCuenta", () => {
  it("reactiva una cuenta deshabilitada temporalmente y abre sesión", async () => {
    const usuarios = new InMemoryUsuarioRepository();
    const sesiones = new InMemorySesionRepository();
    const hasher = {
      hashear: async (p: string) => `h:${p}`,
      verificar: async (h: string, p: string) => h === `h:${p}`,
    };
    const clock = { ahora: () => new Date("2026-11-23T12:00:00.000Z") };

    const usuario = Usuario.restaurar(
      {
        id: "u-1",
        nombre: "Luis",
        apellido: "Florez",
        email: "xl9luis@gmail.com",
        telefono: null,
        rol: "ASESOR",
        activo: true,
        createdAt: "2026-11-20T12:00:00.000Z",
      },
      await hasher.hashear("12345678"),
      "2026-11-22T12:00:00.000Z",
    );
    await usuarios.guardar(usuario);
    (usuarios as unknown as { buscarPorEmailIncluyendoEliminados: (e: string) => Promise<Usuario | null> })
      .buscarPorEmailIncluyendoEliminados = async () => usuario;

    const caso = new ReactivarCuenta(
      usuarios,
      sesiones,
      hasher,
      { nuevo: () => "id-1" },
      new InMemoryTokenGenerator(),
      { hashear: (t) => `hash:${t}` },
      clock,
    );

    const res = await caso.ejecutar({ email: "xl9luis@gmail.com", password: "12345678" });
    expect(res.usuario.email).toBe("xl9luis@gmail.com");
    expect(res.token).toBeTruthy();
    expect(usuario.deletedAt).toBeNull();
  });

  it("falla con UnauthorizedError si la contraseña no coincide", async () => {
    const usuarios = new InMemoryUsuarioRepository();
    const hasher = {
      hashear: async (p: string) => `h:${p}`,
      verificar: async (h: string, p: string) => h === `h:${p}`,
    };
    const usuario = Usuario.restaurar(
      {
        id: "u-1",
        nombre: "Luis",
        apellido: "Florez",
        email: "xl9luis@gmail.com",
        telefono: null,
        rol: "ASESOR",
        activo: true,
        createdAt: "2026-11-20T12:00:00.000Z",
      },
      await hasher.hashear("12345678"),
      "2026-11-22T12:00:00.000Z",
    );
    (usuarios as unknown as { buscarPorEmailIncluyendoEliminados: (e: string) => Promise<Usuario | null> })
      .buscarPorEmailIncluyendoEliminados = async () => usuario;

    const caso = new ReactivarCuenta(
      usuarios,
      new InMemorySesionRepository(),
      hasher,
      { nuevo: () => "id-1" },
      new InMemoryTokenGenerator(),
      { hashear: (t) => `hash:${t}` },
      { ahora: () => new Date("2026-11-23T12:00:00.000Z") },
    );

    await expect(
      caso.ejecutar({ email: "xl9luis@gmail.com", password: "otra" }),
    ).rejects.toThrow(UnauthorizedError);
  });

  it("falla con ConflictError si la cuenta ya está activa", async () => {
    const usuarios = new InMemoryUsuarioRepository();
    const hasher = {
      hashear: async (p: string) => `h:${p}`,
      verificar: async (h: string, p: string) => h === `h:${p}`,
    };
    const usuario = Usuario.crear({
      id: "u-1",
      nombre: "Luis",
      apellido: "Florez",
      email: "xl9luis@gmail.com",
      telefono: null,
      rol: "ASESOR",
      passwordHash: await hasher.hashear("12345678"),
      createdAt: new Date("2026-11-20T12:00:00.000Z"),
    });
    await usuarios.guardar(usuario);
    (usuarios as unknown as { buscarPorEmailIncluyendoEliminados: (e: string) => Promise<Usuario | null> })
      .buscarPorEmailIncluyendoEliminados = async () => usuario;

    const caso = new ReactivarCuenta(
      usuarios,
      new InMemorySesionRepository(),
      hasher,
      { nuevo: () => "id-1" },
      new InMemoryTokenGenerator(),
      { hashear: (t) => `hash:${t}` },
      { ahora: () => new Date("2026-11-23T12:00:00.000Z") },
    );

    await expect(
      caso.ejecutar({ email: "xl9luis@gmail.com", password: "12345678" }),
    ).rejects.toThrow(ConflictError);
  });
});

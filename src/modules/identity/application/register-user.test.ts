import { describe, expect, it } from "vitest";
import type { Clock } from "@/shared/application/clock";
import type { IdGenerator } from "@/shared/application/id-generator";
import type { TokenHasher } from "@/shared/application/token-hasher";
import { ConflictError } from "@/shared/domain/errors";
import { InMemoryPasswordHasher } from "../infrastructure/in-memory-password-hasher";
import { InMemorySesionRepository } from "../infrastructure/in-memory-session-repository";
import { InMemoryTokenGenerator } from "../infrastructure/in-memory-token-generator";
import { InMemoryUsuarioRepository } from "../infrastructure/in-memory-user-repository";
import { RegistrarUsuario } from "./register-user";

const clock: Clock = { ahora: () => new Date("2026-11-20T15:00:00.000Z") };
const tokenHasher: TokenHasher = { hashear: (t) => `sha:${t}` };

function makeIds(): IdGenerator {
  let seq = 0;
  return { nuevo: () => `id-${++seq}` };
}

describe("RegistrarUsuario", () => {
  it("registra un ASESOR nuevo con contraseña hasheada y abre sesión", async () => {
    const usuarios = new InMemoryUsuarioRepository();
    const sesiones = new InMemorySesionRepository();
    const uc = new RegistrarUsuario(
      usuarios,
      sesiones,
      new InMemoryPasswordHasher(),
      makeIds(),
      new InMemoryTokenGenerator(),
      tokenHasher,
      clock,
    );

    const res = await uc.ejecutar({
      nombre: "Laura",
      apellido: "Arango",
      email: "LAURA@auren.co",
      telefono: "301 443 9988",
      password: "Password123",
      confirmarPassword: "Password123",
    });

    expect(res.usuario.rol).toBe("ASESOR");
    expect(res.usuario.email).toBe("laura@auren.co");
    expect(res.usuario.telefono).toBe("3014439988");
    expect("passwordHash" in res.usuario).toBe(false);

    const guardado = await usuarios.buscarPorEmail("laura@auren.co");
    expect(guardado?.passwordHash).toBe("hash:Password123");
  });

  it("rechaza correos duplicados", async () => {
    const usuarios = new InMemoryUsuarioRepository();
    const sesiones = new InMemorySesionRepository();
    const uc = new RegistrarUsuario(
      usuarios,
      sesiones,
      new InMemoryPasswordHasher(),
      makeIds(),
      new InMemoryTokenGenerator(),
      tokenHasher,
      clock,
    );

    await uc.ejecutar({
      nombre: "Laura",
      apellido: "Arango",
      email: "laura@auren.co",
      telefono: "",
      password: "Password123",
      confirmarPassword: "Password123",
    });

    await expect(
      uc.ejecutar({
        nombre: "Otra",
        apellido: "Persona",
        email: "laura@auren.co",
        telefono: "",
        password: "Password123",
        confirmarPassword: "Password123",
      }),
    ).rejects.toThrow(ConflictError);
  });
});

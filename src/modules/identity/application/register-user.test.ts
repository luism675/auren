import { describe, expect, it } from "vitest";
import type { Clock } from "@/shared/application/clock";
import type { IdGenerator } from "@/shared/application/id-generator";
import type { TokenHasher } from "@/shared/application/token-hasher";
import { ForbiddenError } from "@/shared/domain/errors";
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
  it("rechaza el registro público porque las cuentas las crea el administrador", async () => {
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

    await expect(
      uc.ejecutar({
        nombre: "Laura",
        apellido: "Arango",
        email: "laura@auren.co",
        telefono: "3014439988",
        password: "Password123",
        confirmarPassword: "Password123",
      }),
    ).rejects.toThrow(ForbiddenError);
  });
});

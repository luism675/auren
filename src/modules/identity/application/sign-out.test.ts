import { describe, expect, it } from "vitest";
import type { Clock } from "@/shared/application/clock";
import type { TokenHasher } from "@/shared/application/token-hasher";
import { Sesion } from "../domain/session";
import { InMemorySesionRepository } from "../infrastructure/in-memory-session-repository";
import { CerrarSesion } from "./sign-out";

const tokenHasher: TokenHasher = { hashear: (t) => `sha:${t}` };
const fixedNow = new Date("2026-11-20T18:30:00.000Z");
const clock: Clock = { ahora: () => fixedNow };

describe("CerrarSesion", () => {
  it("revoca una sesión existente, registra cerradaEn y es idempotente si no existe", async () => {
    const sesiones = new InMemorySesionRepository();
    await sesiones.guardar(
      Sesion.crear({
        id: "s-1",
        usuarioId: "u-1",
        tokenHash: "sha:tok-1",
        expiraEn: new Date("2026-11-27T15:00:00.000Z"),
      }),
    );

    const uc = new CerrarSesion(sesiones, tokenHasher, clock);
    await uc.ejecutar("tok-1");

    const revocada = await sesiones.buscarPorTokenHash("sha:tok-1");
    expect(revocada?.revocada).toBe(true);
    expect(revocada?.cerradaEn?.getTime()).toBe(fixedNow.getTime());

    await expect(uc.ejecutar("inexistente")).resolves.toBeUndefined();
  });

  it("asigna cerradaEn por defecto cuando no se inyecta Clock", async () => {
    const sesiones = new InMemorySesionRepository();
    await sesiones.guardar(
      Sesion.crear({
        id: "s-2",
        usuarioId: "u-1",
        tokenHash: "sha:tok-2",
        expiraEn: new Date("2026-11-27T15:00:00.000Z"),
      }),
    );

    const uc = new CerrarSesion(sesiones, tokenHasher);
    await uc.ejecutar("tok-2");

    const revocada = await sesiones.buscarPorTokenHash("sha:tok-2");
    expect(revocada?.revocada).toBe(true);
    expect(revocada?.cerradaEn).toBeInstanceOf(Date);
  });
});

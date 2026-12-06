import { describe, expect, it } from "vitest";
import type { Actor } from "@/shared/application/actor";
import type { Clock } from "@/shared/application/clock";
import { InMemoryPortalTokenRepository } from "../infrastructure/in-memory-portal-repository";
import { RevocarEnlacePortal } from "./revoke-portal-link";

const adminActor: Actor = { id: "usr-admin", rol: "ADMIN" };
const tecnicoActor: Actor = { id: "usr-tecnico", rol: "TECNICO" };

const fixedClock: Clock = {
  ahora: () => new Date("2026-11-26T16:00:00.000Z"),
};

describe("RevocarEnlacePortal", () => {
  it("revoca un enlace existente", async () => {
    const tokens = new InMemoryPortalTokenRepository([
      {
        id: "tok-1",
        clienteId: "cli-1",
        expiraEn: "2026-12-10T15:00:00.000Z",
        revocadoEn: null,
        ultimoUsoEn: null,
        createdAt: "2026-11-24T10:00:00.000Z",
      },
    ]);
    const uc = new RevocarEnlacePortal(tokens, fixedClock);

    await uc.ejecutar("tok-1", adminActor);

    const actualizado = await tokens.buscarPorId("tok-1");
    expect(actualizado?.revocadoEn).toBe("2026-11-26T16:00:00.000Z");
  });

  it("rechaza con FORBIDDEN cuando el rol es TECNICO", async () => {
    const tokens = new InMemoryPortalTokenRepository();
    const uc = new RevocarEnlacePortal(tokens, fixedClock);

    await expect(uc.ejecutar("tok-1", tecnicoActor)).rejects.toMatchObject({
      code: "FORBIDDEN",
    });
  });

  it("rechaza con NOT_FOUND cuando el enlace no existe", async () => {
    const tokens = new InMemoryPortalTokenRepository();
    const uc = new RevocarEnlacePortal(tokens, fixedClock);

    await expect(uc.ejecutar("tok-inexistente", adminActor)).rejects.toMatchObject({
      code: "NOT_FOUND",
    });
  });
});

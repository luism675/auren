import { describe, expect, it } from "vitest";
import type { Actor } from "@/shared/application/actor";
import type { Clock } from "@/shared/application/clock";
import type { PortalClienteQuery } from "../domain/portal-ports";
import { InMemoryPortalTokenRepository } from "../infrastructure/in-memory-portal-repository";
import { ListarEnlacesPortal } from "./list-portal-links";

const asesorActor: Actor = { id: "usr-asesor", rol: "ASESOR" };
const tecnicoActor: Actor = { id: "usr-tecnico", rol: "TECNICO" };

const fixedClock: Clock = {
  ahora: () => new Date("2026-11-26T15:00:00.000Z"),
};

const clientesQuery: PortalClienteQuery = {
  async existeCliente(clienteId) {
    return clienteId === "cli-1";
  },
};

describe("ListarEnlacesPortal", () => {
  it("lista los enlaces del cliente calculando si están activos", async () => {
    const tokens = new InMemoryPortalTokenRepository([
      {
        id: "tok-activo",
        clienteId: "cli-1",
        expiraEn: "2026-12-10T15:00:00.000Z",
        revocadoEn: null,
        ultimoUsoEn: "2026-11-25T10:00:00.000Z",
        createdAt: "2026-11-24T10:00:00.000Z",
      },
      {
        id: "tok-expirado",
        clienteId: "cli-1",
        expiraEn: "2026-11-20T15:00:00.000Z",
        revocadoEn: null,
        ultimoUsoEn: null,
        createdAt: "2026-11-01T10:00:00.000Z",
      },
      {
        id: "tok-revocado",
        clienteId: "cli-1",
        expiraEn: "2026-12-10T15:00:00.000Z",
        revocadoEn: "2026-11-25T12:00:00.000Z",
        ultimoUsoEn: null,
        createdAt: "2026-11-23T10:00:00.000Z",
      },
    ]);
    const uc = new ListarEnlacesPortal(tokens, clientesQuery, fixedClock);

    const lista = await uc.ejecutar("cli-1", asesorActor);

    expect(lista).toHaveLength(3);
    expect(lista.find((i) => i.id === "tok-activo")?.activo).toBe(true);
    expect(lista.find((i) => i.id === "tok-expirado")?.activo).toBe(false);
    expect(lista.find((i) => i.id === "tok-revocado")?.activo).toBe(false);
  });

  it("rechaza con FORBIDDEN cuando el rol es TECNICO", async () => {
    const tokens = new InMemoryPortalTokenRepository();
    const uc = new ListarEnlacesPortal(tokens, clientesQuery, fixedClock);

    await expect(uc.ejecutar("cli-1", tecnicoActor)).rejects.toMatchObject({
      code: "FORBIDDEN",
    });
  });

  it("rechaza con NOT_FOUND cuando el cliente no existe", async () => {
    const tokens = new InMemoryPortalTokenRepository();
    const uc = new ListarEnlacesPortal(tokens, clientesQuery, fixedClock);

    await expect(uc.ejecutar("cli-inexistente", asesorActor)).rejects.toMatchObject({
      code: "NOT_FOUND",
    });
  });
});

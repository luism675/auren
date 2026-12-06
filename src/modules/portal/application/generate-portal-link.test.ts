import { describe, expect, it } from "vitest";
import type { Actor } from "@/shared/application/actor";
import type { Clock } from "@/shared/application/clock";
import type { IdGenerator } from "@/shared/application/id-generator";
import type { TokenHasher } from "@/shared/application/token-hasher";
import type {
  PortalClienteQuery,
  PortalEmpresaQuery,
  PortalTokenGenerator,
} from "../domain/portal-ports";
import { InMemoryPortalTokenRepository } from "../infrastructure/in-memory-portal-repository";
import { GenerarEnlacePortal } from "./generate-portal-link";

const adminActor: Actor = { id: "usr-admin", rol: "ADMIN" };
const asesorActor: Actor = { id: "usr-asesor", rol: "ASESOR" };
const tecnicoActor: Actor = { id: "usr-tecnico", rol: "TECNICO" };

const fixedClock: Clock = {
  ahora: () => new Date("2026-11-26T15:00:00.000Z"),
};

const fixedIds: IdGenerator = {
  nuevo: () => "tok-1",
};

const fakeGenerator: PortalTokenGenerator = {
  generar: () => "raw-secret-token",
};

const fakeHasher: TokenHasher = {
  hashear: (token) => `sha256:${token}`,
};

const empresaQuery: PortalEmpresaQuery = {
  async obtener() {
    return {
      nombre: "Auren",
      telefono: null,
      correo: null,
      logoRuta: null,
      colorPrimario: "#0F3D2E",
      diasVigenciaPortal: 15,
      politicaDatosUrl: null,
      correoHabeasData: null,
      avisoTratamientoDatos: null,
    };
  },
};

const clientesQuery: PortalClienteQuery = {
  async existeCliente(clienteId) {
    return clienteId === "cli-1";
  },
};

describe("GenerarEnlacePortal", () => {
  it("genera el enlace para ADMIN, persiste el hash y calcula la expiración", async () => {
    const tokens = new InMemoryPortalTokenRepository();
    const uc = new GenerarEnlacePortal(
      tokens,
      clientesQuery,
      empresaQuery,
      fakeGenerator,
      fakeHasher,
      fixedIds,
      fixedClock,
      "https://portal.auren.co/",
    );

    const res = await uc.ejecutar("cli-1", adminActor);

    expect(res.token).toBe("raw-secret-token");
    expect(res.url).toBe("https://portal.auren.co/portal/raw-secret-token");
    expect(res.enlace).toMatchObject({
      id: "tok-1",
      clienteId: "cli-1",
      expiraEn: "2026-12-11T15:00:00.000Z",
      revocadoEn: null,
      activo: true,
    });
    expect(tokens.obtenerHash("tok-1")).toBe("sha256:raw-secret-token");
  });

  it("permite generar enlaces a ASESOR", async () => {
    const tokens = new InMemoryPortalTokenRepository();
    const uc = new GenerarEnlacePortal(
      tokens,
      clientesQuery,
      empresaQuery,
      fakeGenerator,
      fakeHasher,
      fixedIds,
      fixedClock,
      "http://localhost:3000",
    );

    const res = await uc.ejecutar("cli-1", asesorActor);

    expect(res.url).toBe("http://localhost:3000/portal/raw-secret-token");
  });

  it("rechaza con FORBIDDEN cuando el rol es TECNICO", async () => {
    const tokens = new InMemoryPortalTokenRepository();
    const uc = new GenerarEnlacePortal(
      tokens,
      clientesQuery,
      empresaQuery,
      fakeGenerator,
      fakeHasher,
      fixedIds,
      fixedClock,
      "http://localhost:3000",
    );

    await expect(uc.ejecutar("cli-1", tecnicoActor)).rejects.toMatchObject({
      code: "FORBIDDEN",
    });
  });

  it("rechaza con NOT_FOUND cuando el cliente no existe", async () => {
    const tokens = new InMemoryPortalTokenRepository();
    const uc = new GenerarEnlacePortal(
      tokens,
      clientesQuery,
      empresaQuery,
      fakeGenerator,
      fakeHasher,
      fixedIds,
      fixedClock,
      "http://localhost:3000",
    );

    await expect(uc.ejecutar("cli-inexistente", adminActor)).rejects.toMatchObject({
      code: "NOT_FOUND",
    });
  });
});

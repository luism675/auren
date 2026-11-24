import { describe, expect, it } from "vitest";
import { recomendarPersonaPortalSchema } from "../contracts";
import type { PortalSnapshot } from "../domain/portal";
import { InMemoryPortalRepository } from "../infrastructure/in-memory-portal-repository";
import { RegistrarReferidoPortal } from "./submit-portal-referral";

const portalConContacto: PortalSnapshot = {
  token: "token-valido",
  nombreCompleto: "Camila Salazar",
  codigoReferido: "CAMILA02",
  aceptaContacto: true,
  sedes: [],
  proximaVisita: null,
  pendienteValoracion: null,
  historial: [],
};

const portalSinContacto: PortalSnapshot = {
  ...portalConContacto,
  token: "token-sin-contacto",
  aceptaContacto: false,
};

const dtoValido = recomendarPersonaPortalSchema.parse({
  nombre: "Carlos Mejía",
  telefono: "3005551234",
});

describe("RegistrarReferidoPortal", () => {
  it("registra la recomendación cuando el cliente autoriza contacto", async () => {
    const repo = new InMemoryPortalRepository([portalConContacto]);
    const uc = new RegistrarReferidoPortal(repo);

    const resultado = await uc.ejecutar("token-valido", dtoValido);

    expect(resultado.ok).toBe(true);
    expect(resultado.mensaje).toContain("Carlos Mejía");
  });

  it("rechaza con UNAUTHORIZED si el token no existe", async () => {
    const repo = new InMemoryPortalRepository([portalConContacto]);
    const uc = new RegistrarReferidoPortal(repo);

    await expect(
      uc.ejecutar("token-invalido", dtoValido),
    ).rejects.toMatchObject({ code: "UNAUTHORIZED" });
  });

  it("rechaza con FORBIDDEN si el cliente no autoriza tratamiento de datos", async () => {
    const repo = new InMemoryPortalRepository([portalSinContacto]);
    const uc = new RegistrarReferidoPortal(repo);

    await expect(
      uc.ejecutar("token-sin-contacto", dtoValido),
    ).rejects.toMatchObject({ code: "FORBIDDEN" });
  });
});

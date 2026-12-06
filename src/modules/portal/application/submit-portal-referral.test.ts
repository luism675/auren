import { describe, expect, it } from "vitest";
import { recomendarPersonaPortalSchema } from "../contracts";
import type { PortalSnapshot } from "../domain/portal";
import type { PortalRetencionCommand } from "../domain/portal-ports";
import { InMemoryPortalRepository } from "../infrastructure/in-memory-portal-repository";
import { RegistrarReferidoPortal } from "./submit-portal-referral";

const portalConContacto: PortalSnapshot = {
  token: "token-valido",
  clienteId: "cli-1",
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

function makeFakeRetencionCommand() {
  const referidos: Parameters<PortalRetencionCommand["registrarReferido"]>[0][] = [];
  const command: PortalRetencionCommand = {
    async registrarValoracion() {},
    async registrarReferido(input) {
      referidos.push(input);
    },
  };
  return { command, referidos };
}

const dtoValido = recomendarPersonaPortalSchema.parse({
  nombre: "Carlos Mejía",
  telefono: "3005551234",
});

describe("RegistrarReferidoPortal", () => {
  it("registra la recomendación cuando el cliente autoriza contacto", async () => {
    const repo = new InMemoryPortalRepository([portalConContacto]);
    const { command, referidos } = makeFakeRetencionCommand();
    const uc = new RegistrarReferidoPortal(repo, command);

    const resultado = await uc.ejecutar("token-valido", dtoValido);

    expect(resultado.ok).toBe(true);
    expect(resultado.mensaje).toContain("Carlos Mejía");
    expect(referidos).toEqual([
      {
        referidorId: "cli-1",
        nombre: "Carlos Mejía",
        telefono: "3005551234",
      },
    ]);
  });

  it("rechaza con UNAUTHORIZED si el token no existe", async () => {
    const repo = new InMemoryPortalRepository([portalConContacto]);
    const { command } = makeFakeRetencionCommand();
    const uc = new RegistrarReferidoPortal(repo, command);

    await expect(
      uc.ejecutar("token-invalido", dtoValido),
    ).rejects.toMatchObject({ code: "UNAUTHORIZED" });
  });

  it("rechaza con FORBIDDEN si el cliente no autoriza tratamiento de datos", async () => {
    const repo = new InMemoryPortalRepository([portalSinContacto]);
    const { command, referidos } = makeFakeRetencionCommand();
    const uc = new RegistrarReferidoPortal(repo, command);

    await expect(
      uc.ejecutar("token-sin-contacto", dtoValido),
    ).rejects.toMatchObject({ code: "FORBIDDEN" });
    expect(referidos).toHaveLength(0);
  });
});

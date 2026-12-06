import { describe, expect, it } from "vitest";
import { valorarServicioPortalSchema } from "../contracts";
import type { PortalSnapshot } from "../domain/portal";
import type { PortalRetencionCommand } from "../domain/portal-ports";
import { InMemoryPortalRepository } from "../infrastructure/in-memory-portal-repository";
import { RegistrarValoracionPortal } from "./submit-portal-rating";

const samplePortal: PortalSnapshot = {
  token: "token-valido",
  clienteId: "cli-1",
  nombreCompleto: "Camila Salazar",
  codigoReferido: "CAMILA02",
  aceptaContacto: true,
  sedes: [],
  proximaVisita: null,
  pendienteValoracion: {
    ordenId: "ord-1",
    ordenNumero: 975,
    servicioNombre: "Fumigación general",
    fechaServicio: "2026-11-01T15:00:00.000Z",
  },
  historial: [
    {
      ordenId: "ord-1",
      ordenNumero: 975,
      fechaServicio: "2026-11-01T15:00:00.000Z",
      servicioNombre: "Fumigación general",
      sedeDireccion: "Calle 38 Sur # 27-90",
      municipio: "Envigado",
      tecnicoNombre: "Julián Herrera",
      valorado: false,
    },
    {
      ordenId: "ord-2",
      ordenNumero: 910,
      fechaServicio: "2026-09-01T15:00:00.000Z",
      servicioNombre: "Desinfección",
      sedeDireccion: "Calle 38 Sur # 27-90",
      municipio: "Envigado",
      tecnicoNombre: "Carlos Ramírez",
      valorado: true,
    },
  ],
};

function makeFakeRetencionCommand() {
  const valoraciones: Parameters<PortalRetencionCommand["registrarValoracion"]>[0][] = [];
  const command: PortalRetencionCommand = {
    async registrarValoracion(input) {
      valoraciones.push(input);
    },
    async registrarReferido() {},
  };
  return { command, valoraciones };
}

const dtoValido = valorarServicioPortalSchema.parse({
  ordenId: "ord-1",
  conforme: true,
  puntaje: 5,
  comentario: "Excelente servicio",
});

describe("RegistrarValoracionPortal", () => {
  it("envía la valoración al comando de retención cuando la orden es válida", async () => {
    const repo = new InMemoryPortalRepository([samplePortal]);
    const { command, valoraciones } = makeFakeRetencionCommand();
    const uc = new RegistrarValoracionPortal(repo, command);

    const resultado = await uc.ejecutar("token-valido", dtoValido);

    expect(resultado.ok).toBe(true);
    expect(valoraciones).toEqual([
      {
        ordenId: "ord-1",
        conforme: true,
        puntaje: 5,
        comentario: "Excelente servicio",
      },
    ]);
  });

  it("rechaza con UNAUTHORIZED si el token no existe", async () => {
    const repo = new InMemoryPortalRepository([samplePortal]);
    const { command } = makeFakeRetencionCommand();
    const uc = new RegistrarValoracionPortal(repo, command);

    await expect(
      uc.ejecutar("token-invalido", dtoValido),
    ).rejects.toMatchObject({ code: "UNAUTHORIZED" });
  });

  it("rechaza con NOT_FOUND si la orden no está en el historial", async () => {
    const repo = new InMemoryPortalRepository([samplePortal]);
    const { command } = makeFakeRetencionCommand();
    const uc = new RegistrarValoracionPortal(repo, command);

    await expect(
      uc.ejecutar("token-valido", { ...dtoValido, ordenId: "ord-inexistente" }),
    ).rejects.toMatchObject({ code: "NOT_FOUND" });
  });

  it("rechaza con CONFLICT si el servicio ya fue valorado", async () => {
    const repo = new InMemoryPortalRepository([samplePortal]);
    const { command } = makeFakeRetencionCommand();
    const uc = new RegistrarValoracionPortal(repo, command);

    await expect(
      uc.ejecutar("token-valido", { ...dtoValido, ordenId: "ord-2" }),
    ).rejects.toMatchObject({ code: "CONFLICT" });
  });
});

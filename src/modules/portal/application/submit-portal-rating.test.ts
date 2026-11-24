import { describe, expect, it } from "vitest";
import { valorarServicioPortalSchema } from "../contracts";
import type { PortalSnapshot } from "../domain/portal";
import { InMemoryPortalRepository } from "../infrastructure/in-memory-portal-repository";
import { RegistrarValoracionPortal } from "./submit-portal-rating";

const samplePortal: PortalSnapshot = {
  token: "token-valido",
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
      certificadoCodigo: "CERT-975K",
      certificadoEmitidoEn: "2026-11-01T17:00:00.000Z",
      valorado: false,
    },
  ],
};

const dtoValido = valorarServicioPortalSchema.parse({
  ordenId: "ord-1",
  conforme: true,
  puntaje: 5,
  comentario: "Excelente servicio",
});

describe("RegistrarValoracionPortal", () => {
  it("marca la orden como valorada y limpia pendienteValoracion", async () => {
    const repo = new InMemoryPortalRepository([samplePortal]);
    const uc = new RegistrarValoracionPortal(repo);

    const resultado = await uc.ejecutar("token-valido", dtoValido);

    expect(resultado.ok).toBe(true);
    const guardado = await repo.buscarPorToken("token-valido");
    expect(guardado?.pendienteValoracion).toBeNull();
    expect(guardado?.historial[0]?.valorado).toBe(true);
  });

  it("rechaza con UNAUTHORIZED si el token no existe", async () => {
    const repo = new InMemoryPortalRepository([samplePortal]);
    const uc = new RegistrarValoracionPortal(repo);

    await expect(
      uc.ejecutar("token-invalido", dtoValido),
    ).rejects.toMatchObject({ code: "UNAUTHORIZED" });
  });

  it("rechaza con NOT_FOUND si la orden no está en el historial", async () => {
    const repo = new InMemoryPortalRepository([samplePortal]);
    const uc = new RegistrarValoracionPortal(repo);

    await expect(
      uc.ejecutar("token-valido", { ...dtoValido, ordenId: "ord-inexistente" }),
    ).rejects.toMatchObject({ code: "NOT_FOUND" });
  });
});

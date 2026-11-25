import { describe, expect, it } from "vitest";
import { solicitarServicioPortalSchema } from "../contracts";
import type { PortalSnapshot } from "../domain/portal";
import type { PortalServiciosQuery } from "../domain/portal-ports";
import { InMemoryPortalRepository } from "../infrastructure/in-memory-portal-repository";
import { CrearSolicitudPortal } from "./create-portal-request";

const samplePortal: PortalSnapshot = {
  token: "token-valido",
  nombreCompleto: "Camila Salazar",
  codigoReferido: "CAMILA02",
  aceptaContacto: true,
  sedes: [
    {
      id: "sede-1",
      nombre: "Casa principal",
      direccion: "Calle 38 Sur # 27-90",
      municipio: "Envigado",
    },
  ],
  proximaVisita: null,
  pendienteValoracion: null,
  historial: [],
};

const serviciosQuery: PortalServiciosQuery = {
  async obtener(id) {
    return id === "srv-1"
      ? { id: "srv-1", nombre: "Fumigación general", precioMinM2: 1500, precioMaxM2: 2500 }
      : null;
  },
  async listarActivos() {
    return [{ id: "srv-1", nombre: "Fumigación general", precioMinM2: 1500, precioMaxM2: 2500 }];
  },
};

const dtoValido = solicitarServicioPortalSchema.parse({
  sedeId: "sede-1",
  servicioId: "srv-1",
  fechaPreferida: "2026-12-01",
  notas: "En la mañana",
});

describe("CrearSolicitudPortal", () => {
  it("registra la solicitud y actualiza la próxima visita del portal", async () => {
    const repo = new InMemoryPortalRepository([samplePortal], 1020);
    const uc = new CrearSolicitudPortal(repo, serviciosQuery);

    const resultado = await uc.ejecutar("token-valido", dtoValido);

    expect(resultado.ordenNumero).toBe(1020);
    const guardado = await repo.buscarPorToken("token-valido");
    expect(guardado?.proximaVisita).toMatchObject({
      ordenNumero: 1020,
      servicioNombre: "Fumigación general",
      estadoLabel: "Solicitud recibida",
    });
  });

  it("rechaza con UNAUTHORIZED si el token no existe", async () => {
    const repo = new InMemoryPortalRepository([samplePortal]);
    const uc = new CrearSolicitudPortal(repo, serviciosQuery);

    await expect(
      uc.ejecutar("token-invalido", dtoValido),
    ).rejects.toMatchObject({ code: "UNAUTHORIZED" });
  });

  it("rechaza con NOT_FOUND si la sede no pertenece al cliente", async () => {
    const repo = new InMemoryPortalRepository([samplePortal]);
    const uc = new CrearSolicitudPortal(repo, serviciosQuery);

    await expect(
      uc.ejecutar("token-valido", { ...dtoValido, sedeId: "sede-ajena" }),
    ).rejects.toMatchObject({ code: "NOT_FOUND" });
  });

  it("rechaza con NOT_FOUND si el servicio no existe", async () => {
    const repo = new InMemoryPortalRepository([samplePortal]);
    const uc = new CrearSolicitudPortal(repo, serviciosQuery);

    await expect(
      uc.ejecutar("token-valido", {
        ...dtoValido,
        servicioId: "srv-inexistente",
      }),
    ).rejects.toMatchObject({ code: "NOT_FOUND" });
  });
});

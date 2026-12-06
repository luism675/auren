import { describe, expect, it } from "vitest";
import type { PortalSnapshot } from "../domain/portal";
import type {
  PortalEmpresaQuery,
  PortalServiciosQuery,
} from "../domain/portal-ports";
import { InMemoryPortalRepository } from "../infrastructure/in-memory-portal-repository";
import { ObtenerVistaPortal } from "./get-portal-view";

const samplePortal: PortalSnapshot = {
  token: "token-valido",
  clienteId: "cli-1",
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

const empresaQuery: PortalEmpresaQuery = {
  async obtener() {
    return {
      nombre: "Auren Fumigaciones",
      telefono: "3001234567",
      correo: "hola@auren.co",
      logoRuta: null,
      colorPrimario: "#0F766E",
      diasVigenciaPortal: 30,
      politicaDatosUrl: null,
      correoHabeasData: null,
      avisoTratamientoDatos: null,
    };
  },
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

describe("ObtenerVistaPortal", () => {
  it("devuelve la vista consolidada del portal para un token válido", async () => {
    const repo = new InMemoryPortalRepository([samplePortal]);
    const uc = new ObtenerVistaPortal(repo, empresaQuery, serviciosQuery);

    const vista = await uc.ejecutar(" token-valido ");

    expect(vista.cliente.nombreCompleto).toBe("Camila Salazar");
    expect(vista.empresa.nombre).toBe("Auren Fumigaciones");
    expect(vista.serviciosDisponibles).toHaveLength(1);
  });

  it("rechaza con UNAUTHORIZED cuando el token no existe", async () => {
    const repo = new InMemoryPortalRepository([samplePortal]);
    const uc = new ObtenerVistaPortal(repo, empresaQuery, serviciosQuery);

    await expect(uc.ejecutar("token-inexistente")).rejects.toMatchObject({
      code: "UNAUTHORIZED",
    });
  });
});

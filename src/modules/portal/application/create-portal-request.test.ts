import { describe, expect, it } from "vitest";
import { solicitarServicioPortalSchema } from "../contracts";
import type { PortalSnapshot } from "../domain/portal";
import type {
  PortalOrdenCommand,
  PortalServiciosQuery,
} from "../domain/portal-ports";
import { InMemoryPortalRepository } from "../infrastructure/in-memory-portal-repository";
import { CrearSolicitudPortal } from "./create-portal-request";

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

function makeFakeOrdenCommand(ordenNumero = 1020) {
  const llamadas: Parameters<PortalOrdenCommand["crearOrden"]>[0][] = [];
  const command: PortalOrdenCommand = {
    async crearOrden(input) {
      llamadas.push(input);
      return { ordenId: "ord-nueva", ordenNumero };
    },
  };
  return { command, llamadas };
}

const dtoValido = solicitarServicioPortalSchema.parse({
  sedeId: "sede-1",
  servicioId: "srv-1",
  fechaPreferida: "2026-12-01",
  notas: "En la mañana",
});

describe("CrearSolicitudPortal", () => {
  it("crea la orden desde el portal y retorna el número asignado", async () => {
    const repo = new InMemoryPortalRepository([samplePortal]);
    const { command, llamadas } = makeFakeOrdenCommand(1020);
    const uc = new CrearSolicitudPortal(repo, serviciosQuery, command);

    const resultado = await uc.ejecutar("token-valido", dtoValido);

    expect(resultado.ordenNumero).toBe(1020);
    expect(llamadas).toEqual([
      {
        clienteId: "cli-1",
        sedeId: "sede-1",
        servicioId: "srv-1",
        fechaPreferida: "2026-12-01",
        notas: "En la mañana",
        ordenOrigenId: null,
      },
    ]);
  });

  it("enlaza la orden original solo si se pide el refuerzo recomendado", async () => {
    const repo = new InMemoryPortalRepository([
      {
        ...samplePortal,
        proximaVisita: {
          ordenNumero: 1001,
          fechaProgramada: "2026-12-01T17:00:00.000Z",
          servicioNombre: "Fumigación general",
          sedeDireccion: "Calle 38 Sur # 27-90",
          municipio: "Envigado",
          estadoLabel: "Recomendada",
          porConfirmar: true,
          refuerzo: { ordenId: "ord-1001", sedeId: "sede-1", servicioId: "srv-1" },
        },
      },
    ]);
    const { command, llamadas } = makeFakeOrdenCommand();
    const otroServicio: PortalServiciosQuery = {
      ...serviciosQuery,
      obtener: async (id) => ({ id, nombre: id, precioMinM2: null, precioMaxM2: null }),
    };
    const uc = new CrearSolicitudPortal(repo, otroServicio, command);

    await uc.ejecutar("token-valido", dtoValido);
    await uc.ejecutar("token-valido", { ...dtoValido, servicioId: "srv-2" });

    expect(llamadas.map((l) => l.ordenOrigenId)).toEqual(["ord-1001", null]);
  });

  it("envía fechaPreferida en null cuando viene vacía", async () => {
    const repo = new InMemoryPortalRepository([samplePortal]);
    const { command, llamadas } = makeFakeOrdenCommand(1021);
    const uc = new CrearSolicitudPortal(repo, serviciosQuery, command);

    await uc.ejecutar("token-valido", { ...dtoValido, fechaPreferida: "   " });

    expect(llamadas[0]?.fechaPreferida).toBeNull();
  });

  it("rechaza con UNAUTHORIZED si el token no existe", async () => {
    const repo = new InMemoryPortalRepository([samplePortal]);
    const { command } = makeFakeOrdenCommand();
    const uc = new CrearSolicitudPortal(repo, serviciosQuery, command);

    await expect(
      uc.ejecutar("token-invalido", dtoValido),
    ).rejects.toMatchObject({ code: "UNAUTHORIZED" });
  });

  it("rechaza con NOT_FOUND si la sede no pertenece al cliente", async () => {
    const repo = new InMemoryPortalRepository([samplePortal]);
    const { command } = makeFakeOrdenCommand();
    const uc = new CrearSolicitudPortal(repo, serviciosQuery, command);

    await expect(
      uc.ejecutar("token-valido", { ...dtoValido, sedeId: "sede-ajena" }),
    ).rejects.toMatchObject({ code: "NOT_FOUND" });
  });

  it("rechaza con NOT_FOUND si el servicio no existe", async () => {
    const repo = new InMemoryPortalRepository([samplePortal]);
    const { command } = makeFakeOrdenCommand();
    const uc = new CrearSolicitudPortal(repo, serviciosQuery, command);

    await expect(
      uc.ejecutar("token-valido", {
        ...dtoValido,
        servicioId: "srv-inexistente",
      }),
    ).rejects.toMatchObject({ code: "NOT_FOUND" });
  });
});

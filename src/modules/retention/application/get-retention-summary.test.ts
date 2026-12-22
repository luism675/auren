import { describe, expect, it } from "vitest";
import { ClientePorVencer } from "../domain/expiring-client";
import { Valoracion } from "../domain/rating";
import { Referido, type EstadoReferidoDominio } from "../domain/referral";
import {
  InMemoryClientePorVencerRepository,
  InMemoryReferidoRepository,
  InMemoryRetencionResumenRepository,
  InMemoryValoracionRepository,
} from "../infrastructure/in-memory-retention-repository";
import { ObtenerResumenRetencion } from "./get-retention-summary";

const FECHA = "2026-02-01T10:00:00.000Z";
const asesor = { id: "u1", rol: "ASESOR" as const };
const tecnico = { id: "u2", rol: "TECNICO" as const };

const porVencer = (id: string, diasRestantes: number) =>
  ClientePorVencer.restaurar({
    id,
    ordenId: id,
    ordenNumero: 1,
    clienteId: "c",
    clienteNombre: "Hotel Mirador",
    clienteTelefono: "3164412090",
    aceptaContacto: true,
    sedeDireccion: "Calle 52",
    municipio: "Medellín",
    servicioNombre: "Fumigación",
    ultimaVisita: FECHA,
    proximaVisita: FECHA,
    diasRestantes,
  });

const valoracion = (id: string, puntaje: number | null, conforme: boolean, atendida = false) =>
  Valoracion.restaurar({
    id,
    ordenId: id,
    ordenNumero: 1,
    clienteNombre: "Hotel Mirador",
    clienteTelefono: "3164412090",
    servicioNombre: "Fumigación",
    tecnicoNombre: null,
    conforme,
    puntaje,
    comentario: null,
    atendidaEn: atendida ? FECHA : null,
    createdAt: FECHA,
  });

const referido = (id: string, estado: EstadoReferidoDominio) =>
  Referido.restaurar({
    id,
    referidorId: "c",
    referidorNombre: "Hotel Mirador",
    referidorTelefono: "3164412090",
    referidorCodigo: "HOTEL01",
    nombre: "Asados El Patio",
    telefono: "3018765432",
    estado,
    recompensaEntregada: false,
    notas: null,
    createdAt: FECHA,
  });

describe("ObtenerResumenRetencion", () => {
  it("resume vencidos, inconformes sin atender, puntaje y referidos", async () => {
    const repo = new InMemoryRetencionResumenRepository(
      new InMemoryClientePorVencerRepository([porVencer("a", -1), porVencer("b", 0)]),
      new InMemoryValoracionRepository([
        valoracion("a", 2, true),
        valoracion("b", null, false),
        valoracion("c", 1, false, true),
        valoracion("d", 5, true),
      ]),
      new InMemoryReferidoRepository([
        referido("a", "PENDIENTE"),
        referido("b", "CONTACTADO"),
        referido("c", "CONVERTIDO"),
        referido("d", "DESCARTADO"),
      ]),
    );

    expect(await new ObtenerResumenRetencion(repo).ejecutar(asesor)).toEqual({
      porVencerTotal: 2,
      vencidosCount: 1,
      inconformesSinAtender: 2,
      puntajePromedio: 2.7,
      referidosActivos: 2,
      referidosConvertidos: 1,
    });
  });

  it("no inventa un promedio cuando nadie ha puntuado", async () => {
    const uc = new ObtenerResumenRetencion(new InMemoryRetencionResumenRepository());
    expect((await uc.ejecutar(asesor)).puntajePromedio).toBeNull();
  });

  it("rechaza roles no autorizados", async () => {
    const uc = new ObtenerResumenRetencion(new InMemoryRetencionResumenRepository());
    await expect(uc.ejecutar(tecnico)).rejects.toMatchObject({ code: "FORBIDDEN" });
  });
});

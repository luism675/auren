import { describe, expect, it } from "vitest";
import { ClientePorVencer } from "../domain/expiring-client";
import { Valoracion } from "../domain/rating";
import { Referido } from "../domain/referral";
import {
  InMemoryClientePorVencerRepository,
  InMemoryReferidoRepository,
  InMemoryValoracionRepository,
} from "../infrastructure/in-memory-retention-repository";
import { ListarClientesPorVencer } from "./list-expiring-clients";

const asesor = { id: "u1", rol: "ASESOR" as const };
const tecnico = { id: "u2", rol: "TECNICO" as const };

function buildUseCase() {
  const porVencerRepo = new InMemoryClientePorVencerRepository([
    ClientePorVencer.restaurar({
      id: "pv-1",
      ordenId: "ord-1",
      ordenNumero: 101,
      clienteId: "cli-1",
      clienteNombre: "Restaurante La Fogata",
      clienteTelefono: "3005148899",
      aceptaContacto: true,
      sedeDireccion: "Circular 74 # 39B-18",
      municipio: "Medellín",
      servicioNombre: "Fumigación comercial",
      ultimaVisita: "2026-01-01T10:00:00.000Z",
      proximaVisita: "2026-02-01T10:00:00.000Z",
      diasRestantes: -4,
    }),
    ClientePorVencer.restaurar({
      id: "pv-2",
      ordenId: "ord-2",
      ordenNumero: 102,
      clienteId: "cli-2",
      clienteNombre: "Panadería El Trigal",
      clienteTelefono: "3203197745",
      aceptaContacto: true,
      sedeDireccion: "Calle 33 # 65C-22",
      municipio: "Envigado",
      servicioNombre: "Control de roedores",
      ultimaVisita: "2026-01-10T10:00:00.000Z",
      proximaVisita: "2026-02-15T10:00:00.000Z",
      diasRestantes: 5,
    }),
    ClientePorVencer.restaurar({
      id: "pv-3",
      ordenId: "ord-3",
      ordenNumero: 103,
      clienteId: "cli-3",
      clienteNombre: "Hotel Mirador",
      clienteTelefono: "3164412090",
      aceptaContacto: false,
      sedeDireccion: "Calle 52 # 46-30",
      municipio: "Medellín",
      servicioNombre: "Fumigación residencial",
      ultimaVisita: "2026-01-20T10:00:00.000Z",
      proximaVisita: "2026-02-28T10:00:00.000Z",
      diasRestantes: 20,
    }),
  ]);

  const valoracionesRepo = new InMemoryValoracionRepository([
    Valoracion.restaurar({
      id: "val-1",
      ordenId: "ord-1",
      ordenNumero: 101,
      clienteNombre: "Restaurante La Fogata",
      clienteTelefono: "3005148899",
      servicioNombre: "Fumigación comercial",
      tecnicoNombre: "Carlos",
      conforme: false,
      puntaje: 2,
      comentario: "Actividad pendiente",
      atendidaEn: null,
      createdAt: "2026-02-01T10:00:00.000Z",
    }),
  ]);

  const referidosRepo = new InMemoryReferidoRepository([
    Referido.restaurar({
      id: "ref-1",
      referidorId: "cli-1",
      referidorNombre: "Restaurante La Fogata",
      referidorTelefono: "3005148899",
      referidorCodigo: "FOGATA01",
      nombre: "Asados El Patio",
      telefono: "3018765432",
      estado: "PENDIENTE",
      recompensaEntregada: false,
      notas: null,
      createdAt: "2026-02-01T10:00:00.000Z",
    }),
  ]);

  return new ListarClientesPorVencer(porVencerRepo, valoracionesRepo, referidosRepo);
}

describe("ListarClientesPorVencer", () => {
  it("lista clientes ordenados por días restantes y calcula el resumen", async () => {
    const res = await buildUseCase().ejecutar({}, asesor);

    expect(res.total).toBe(3);
    expect(res.items.map((item) => item.id)).toEqual(["pv-1", "pv-2", "pv-3"]);
    expect(res.resumen).toEqual({
      porVencerTotal: 3,
      vencidosCount: 1,
      inconformesSinAtender: 1,
      puntajePromedio: 2,
      referidosActivos: 1,
      referidosConvertidos: 0,
    });
  });

  it("filtra por ventana y búsqueda de texto", async () => {
    const uc = buildUseCase();

    const vencidos = await uc.ejecutar({ ventana: "VENCIDOS" }, asesor);
    expect(vencidos.items.map((item) => item.id)).toEqual(["pv-1"]);

    const sieteDias = await uc.ejecutar({ ventana: "7_DIAS" }, asesor);
    expect(sieteDias.items.map((item) => item.id)).toEqual(["pv-2"]);

    const porMunicipio = await uc.ejecutar({ q: "envigado" }, asesor);
    expect(porMunicipio.items.map((item) => item.id)).toEqual(["pv-2"]);
  });

  it("rechaza roles no autorizados", async () => {
    await expect(buildUseCase().ejecutar({}, tecnico)).rejects.toMatchObject({
      code: "FORBIDDEN",
    });
  });
});

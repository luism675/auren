import { describe, expect, it } from "vitest";
import { Valoracion } from "../domain/rating";
import {
  InMemoryClientePorVencerRepository,
  InMemoryReferidoRepository,
  InMemoryValoracionRepository,
} from "../infrastructure/in-memory-retention-repository";
import { ListarValoraciones } from "./list-ratings";

const admin = { id: "u1", rol: "ADMIN" as const };
const tecnico = { id: "u2", rol: "TECNICO" as const };

function buildUseCase() {
  const valoracionesRepo = new InMemoryValoracionRepository([
    Valoracion.restaurar({
      id: "val-1",
      ordenId: "ord-1",
      ordenNumero: 101,
      clienteNombre: "Lucía Giraldo",
      clienteTelefono: "3125547710",
      servicioNombre: "Erradicación de chinches",
      tecnicoNombre: "Julián Herrera",
      conforme: false,
      puntaje: 2,
      comentario: "Actividad en sala",
      atendidaEn: null,
      createdAt: "2026-02-02T10:00:00.000Z",
    }),
    Valoracion.restaurar({
      id: "val-2",
      ordenId: "ord-2",
      ordenNumero: 102,
      clienteNombre: "Panadería El Trigal",
      clienteTelefono: "3203197745",
      servicioNombre: "Desinfección de tanques",
      tecnicoNombre: "Carlos Ramírez",
      conforme: true,
      puntaje: 5,
      comentario: "Excelente trabajo",
      atendidaEn: "2026-02-03T12:00:00.000Z",
      createdAt: "2026-02-01T10:00:00.000Z",
    }),
  ]);

  return new ListarValoraciones(
    valoracionesRepo,
    new InMemoryClientePorVencerRepository(),
    new InMemoryReferidoRepository(),
  );
}

describe("ListarValoraciones", () => {
  it("lista valoraciones ordenadas de más reciente a más antigua", async () => {
    const res = await buildUseCase().ejecutar({}, admin);
    expect(res.total).toBe(2);
    expect(res.items.map((item) => item.id)).toEqual(["val-1", "val-2"]);
    expect(res.resumen.puntajePromedio).toBe(3.5);
    expect(res.resumen.inconformesSinAtender).toBe(1);
  });

  it("filtra por estado de atención, inconformidad y texto", async () => {
    const uc = buildUseCase();

    const inconformes = await uc.ejecutar({ filtro: "INCONFORMES" }, admin);
    expect(inconformes.items.map((item) => item.id)).toEqual(["val-1"]);

    const atendidas = await uc.ejecutar({ filtro: "ATENDIDAS" }, admin);
    expect(atendidas.items.map((item) => item.id)).toEqual(["val-2"]);

    const porTecnico = await uc.ejecutar({ q: "carlos" }, admin);
    expect(porTecnico.items.map((item) => item.id)).toEqual(["val-2"]);
  });

  it("rechaza roles no autorizados", async () => {
    await expect(buildUseCase().ejecutar({}, tecnico)).rejects.toMatchObject({
      code: "FORBIDDEN",
    });
  });
});

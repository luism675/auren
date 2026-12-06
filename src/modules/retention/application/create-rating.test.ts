import { describe, expect, it } from "vitest";
import { Valoracion } from "../domain/rating";
import { InMemoryValoracionRepository } from "../infrastructure/in-memory-retention-repository";
import { RegistrarValoracion } from "./create-rating";

const fixedClock = { ahora: () => new Date("2026-03-05T14:00:00.000Z") };

function makeIds(valor = "val-nuevo") {
  return { nuevo: () => valor };
}

describe("RegistrarValoracion", () => {
  it("registra una valoración válida y normaliza comentario vacío a null", async () => {
    const repo = new InMemoryValoracionRepository();
    const uc = new RegistrarValoracion(repo, makeIds("val-1"), fixedClock);

    const creada = await uc.ejecutar({
      ordenId: "  ord-101  ",
      conforme: true,
      puntaje: 5,
      comentario: "  Excelente atención  ",
    });

    expect(creada).toMatchObject({
      id: "val-1",
      ordenId: "ord-101",
      conforme: true,
      puntaje: 5,
      comentario: "Excelente atención",
      atendidaEn: null,
      createdAt: "2026-03-05T14:00:00.000Z",
    });

    const guardada = await repo.buscarPorOrdenId("ord-101");
    expect(guardada?.id).toBe("val-1");

    const ucSinComentario = new RegistrarValoracion(repo, makeIds("val-2"), fixedClock);
    const sinComentario = await ucSinComentario.ejecutar({
      ordenId: "ord-102",
      conforme: false,
      puntaje: null,
      comentario: "   ",
    });
    expect(sinComentario.comentario).toBeNull();
    expect(sinComentario.puntaje).toBeNull();
  });

  it("rechaza orden vacía o puntajes fuera del rango 1..5", async () => {
    const repo = new InMemoryValoracionRepository();
    const uc = new RegistrarValoracion(repo, makeIds(), fixedClock);

    await expect(
      uc.ejecutar({ ordenId: "   ", conforme: true, puntaje: 5, comentario: "" }),
    ).rejects.toMatchObject({ code: "VALIDATION" });

    for (const puntaje of [0, 6, 3.5, -1]) {
      await expect(
        uc.ejecutar({ ordenId: "ord-1", conforme: true, puntaje, comentario: "" }),
      ).rejects.toMatchObject({ code: "VALIDATION" });
    }
  });

  it("lanza ConflictError si la orden ya fue valorada", async () => {
    const repo = new InMemoryValoracionRepository([
      Valoracion.restaurar({
        id: "val-existente",
        ordenId: "ord-101",
        ordenNumero: 101,
        clienteNombre: "Lucía Giraldo",
        clienteTelefono: "3125547710",
        servicioNombre: "Fumigación",
        tecnicoNombre: null,
        conforme: true,
        puntaje: 5,
        comentario: null,
        atendidaEn: null,
        createdAt: "2026-03-01T10:00:00.000Z",
      }),
    ]);
    const uc = new RegistrarValoracion(repo, makeIds(), fixedClock);

    await expect(
      uc.ejecutar({
        ordenId: "ord-101",
        conforme: false,
        puntaje: 2,
        comentario: "Intento duplicado",
      }),
    ).rejects.toMatchObject({ code: "CONFLICT" });
  });
});

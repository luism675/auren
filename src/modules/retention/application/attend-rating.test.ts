import { describe, expect, it } from "vitest";
import { Valoracion } from "../domain/rating";
import { InMemoryValoracionRepository } from "../infrastructure/in-memory-retention-repository";
import { AtenderValoracion } from "./attend-rating";

const admin = { id: "u1", rol: "ADMIN" as const };
const tecnico = { id: "u2", rol: "TECNICO" as const };
const fixedClock = { ahora: () => new Date("2026-03-01T15:30:00.000Z") };

function buildUseCase() {
  const repo = new InMemoryValoracionRepository([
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
  ]);
  return { repo, uc: new AtenderValoracion(repo, fixedClock) };
}

describe("AtenderValoracion", () => {
  it("marca la valoración como atendida usando el reloj del sistema", async () => {
    const { repo, uc } = buildUseCase();
    const res = await uc.ejecutar("val-1", admin);

    expect(res.despues.atendidaEn).toBe("2026-03-01T15:30:00.000Z");
    expect(res.antes.atendidaEn).toBeNull();
    const guardada = await repo.buscarPorId("val-1");
    expect(guardada?.toDto().atendidaEn).toBe("2026-03-01T15:30:00.000Z");
  });

  it("conserva la fecha original si ya estaba atendida", async () => {
    const { uc } = buildUseCase();
    await uc.ejecutar("val-1", admin);

    const segundoIntento = new AtenderValoracion(
      new InMemoryValoracionRepository([
        Valoracion.restaurar({
          id: "val-2",
          ordenId: "ord-2",
          ordenNumero: 102,
          clienteNombre: "Cliente",
          clienteTelefono: "3000000000",
          servicioNombre: "Servicio",
          tecnicoNombre: null,
          conforme: true,
          puntaje: 5,
          comentario: null,
          atendidaEn: "2026-02-10T08:00:00.000Z",
          createdAt: "2026-02-09T08:00:00.000Z",
        }),
      ]),
      fixedClock,
    );

    const res = await segundoIntento.ejecutar("val-2", admin);
    expect(res.despues.atendidaEn).toBe("2026-02-10T08:00:00.000Z");
  });

  it("lanza NotFoundError si la valoración no existe", async () => {
    const { uc } = buildUseCase();
    await expect(uc.ejecutar("inexistente", admin)).rejects.toMatchObject({
      code: "NOT_FOUND",
    });
  });

  it("rechaza roles no autorizados", async () => {
    const { uc } = buildUseCase();
    await expect(uc.ejecutar("val-1", tecnico)).rejects.toMatchObject({
      code: "FORBIDDEN",
    });
  });
});

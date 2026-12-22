import { describe, expect, it } from "vitest";
import { Valoracion } from "../domain/rating";
import { InMemoryValoracionRepository } from "../infrastructure/in-memory-retention-repository";
import { ListarValoraciones } from "./list-ratings";

const admin = { id: "u1", rol: "ADMIN" as const };
const tecnico = { id: "u2", rol: "TECNICO" as const };
const pagina = { pagina: 1, porPagina: 25 };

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

  return new ListarValoraciones(valoracionesRepo);
}

describe("ListarValoraciones", () => {
  it("lista valoraciones ordenadas de más reciente a más antigua", async () => {
    const res = await buildUseCase().ejecutar({ ...pagina }, admin);
    expect(res.total).toBe(2);
    expect(res.items.map((item) => item.id)).toEqual(["val-1", "val-2"]);
  });

  it("filtra por estado de atención, inconformidad y texto", async () => {
    const uc = buildUseCase();

    const inconformes = await uc.ejecutar({ filtro: "INCONFORMES", ...pagina }, admin);
    expect(inconformes.items.map((item) => item.id)).toEqual(["val-1"]);

    const atendidas = await uc.ejecutar({ filtro: "ATENDIDAS", ...pagina }, admin);
    expect(atendidas.items.map((item) => item.id)).toEqual(["val-2"]);

    const porTecnico = await uc.ejecutar({ q: "carlos", ...pagina }, admin);
    expect(porTecnico.items.map((item) => item.id)).toEqual(["val-2"]);
  });

  it("recorta la página, cuenta todo lo filtrado y deja vacía la que está fuera de rango", async () => {
    const uc = buildUseCase();

    const ultima = await uc.ejecutar({ pagina: 2, porPagina: 1 }, admin);
    expect(ultima).toMatchObject({ total: 2, pagina: 2, porPagina: 1 });
    expect(ultima.items.map((item) => item.id)).toEqual(["val-2"]);

    const fuera = await uc.ejecutar({ pagina: 9, porPagina: 25 }, admin);
    expect(fuera).toEqual({ items: [], total: 2, pagina: 9, porPagina: 25 });
  });

  it("rechaza roles no autorizados", async () => {
    await expect(buildUseCase().ejecutar({ ...pagina }, tecnico)).rejects.toMatchObject({
      code: "FORBIDDEN",
    });
  });
});

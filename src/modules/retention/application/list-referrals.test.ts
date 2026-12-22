import { describe, expect, it } from "vitest";
import { Referido } from "../domain/referral";
import { InMemoryReferidoRepository } from "../infrastructure/in-memory-retention-repository";
import { ListarReferidos } from "./list-referrals";

const asesor = { id: "u1", rol: "ASESOR" as const };
const tecnico = { id: "u2", rol: "TECNICO" as const };
const pagina = { pagina: 1, porPagina: 25 };

function buildUseCase() {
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
      createdAt: "2026-02-02T10:00:00.000Z",
    }),
    Referido.restaurar({
      id: "ref-2",
      referidorId: "cli-2",
      referidorNombre: "Bodega AgroAndes",
      referidorTelefono: "3104829910",
      referidorCodigo: "AGRO03",
      nombre: "Supermercado La Economía",
      telefono: "3048126655",
      estado: "CONVERTIDO",
      recompensaEntregada: true,
      notas: "Bono entregado",
      createdAt: "2026-02-01T10:00:00.000Z",
    }),
  ]);

  return new ListarReferidos(referidosRepo);
}

describe("ListarReferidos", () => {
  it("lista referidos ordenados por fecha descendente", async () => {
    const res = await buildUseCase().ejecutar({ ...pagina }, asesor);
    expect(res.total).toBe(2);
    expect(res.items.map((item) => item.id)).toEqual(["ref-1", "ref-2"]);
  });

  it("filtra por estado y búsqueda por código o nombre", async () => {
    const uc = buildUseCase();

    const convertidos = await uc.ejecutar({ estado: "CONVERTIDO", ...pagina }, asesor);
    expect(convertidos.items.map((item) => item.id)).toEqual(["ref-2"]);

    const porCodigo = await uc.ejecutar({ q: "fogata01", ...pagina }, asesor);
    expect(porCodigo.items.map((item) => item.id)).toEqual(["ref-1"]);
  });

  it("recorta la página, cuenta todo lo filtrado y deja vacía la que está fuera de rango", async () => {
    const uc = buildUseCase();

    const ultima = await uc.ejecutar({ pagina: 2, porPagina: 1 }, asesor);
    expect(ultima).toMatchObject({ total: 2, pagina: 2, porPagina: 1 });
    expect(ultima.items.map((item) => item.id)).toEqual(["ref-2"]);

    const fuera = await uc.ejecutar({ pagina: 9, porPagina: 25 }, asesor);
    expect(fuera).toEqual({ items: [], total: 2, pagina: 9, porPagina: 25 });
  });

  it("rechaza roles no autorizados", async () => {
    await expect(buildUseCase().ejecutar({ ...pagina }, tecnico)).rejects.toMatchObject({
      code: "FORBIDDEN",
    });
  });
});

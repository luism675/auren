import { describe, expect, it } from "vitest";
import { ForbiddenError } from "@/shared/domain/errors";
import { Cobro } from "../domain/charge";
import { InMemoryCobroRepository } from "../infrastructure/in-memory-charge-repository";
import { ObtenerCobroPorOrden } from "./get-charge-by-order";

describe("ObtenerCobroPorOrden", () => {
  it("permite a ADMIN y ASESOR obtener un cobro existente por ordenId o identificador", async () => {
    const repo = new InMemoryCobroRepository();
    await repo.guardar(
      Cobro.crearPendiente({
        id: "cobro-1",
        ordenId: "ord-1",
        ordenNumero: 1050,
        clienteNombre: "Restaurante La Fogata",
        clienteTelefono: "3005148899",
        servicioNombre: "Fumigación",
        fechaServicio: "2026-11-21T14:00:00.000Z",
        valor: 250000,
      }),
    );

    const uc = new ObtenerCobroPorOrden(repo);

    const comoAdmin = await uc.ejecutar("ord-1", { id: "admin-1", rol: "ADMIN" });
    expect(comoAdmin?.ordenId).toBe("ord-1");
    expect(comoAdmin?.cobroId).toBe("cobro-1");
    expect(comoAdmin?.saldoPendiente).toBe(250000);

    const comoAsesor = await uc.ejecutar("cobro-1", { id: "asesor-1", rol: "ASESOR" });
    expect(comoAsesor?.id).toBe("cobro-1");
  });

  it("retorna null cuando no existe cobro para la orden indicada", async () => {
    const repo = new InMemoryCobroRepository();
    const uc = new ObtenerCobroPorOrden(repo);

    const resultado = await uc.ejecutar("ord-inexistente", { id: "admin-1", rol: "ADMIN" });
    expect(resultado).toBeNull();
  });

  it("rechaza la consulta con ForbiddenError cuando el actor es TECNICO", async () => {
    const repo = new InMemoryCobroRepository();
    const uc = new ObtenerCobroPorOrden(repo);

    await expect(uc.ejecutar("ord-1", { id: "tec-1", rol: "TECNICO" })).rejects.toThrow(
      ForbiddenError,
    );
  });
});

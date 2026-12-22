import { describe, expect, it } from "vitest";
import { ForbiddenError, NotFoundError } from "@/shared/domain/errors";
import { Cobro } from "../domain/charge";
import { InMemoryCobroRepository } from "../infrastructure/in-memory-charge-repository";
import { ObtenerMovimientoCaja } from "./get-charge";

describe("ObtenerMovimientoCaja", () => {
  it("devuelve el movimiento por id, 404 si no existe y exige ADMIN o ASESOR", async () => {
    const repo = new InMemoryCobroRepository();
    await repo.guardar(
      Cobro.crearPendiente({
        id: "c-1",
        ordenId: "o-1",
        ordenNumero: 1,
        clienteNombre: "Ana",
        clienteTelefono: "3001112233",
        servicioNombre: "Fumigación",
        fechaServicio: null,
        valor: 90000,
      }),
    );
    const uc = new ObtenerMovimientoCaja(repo);

    const movimiento = await uc.ejecutar("c-1", { id: "a", rol: "ASESOR" });
    expect(movimiento).toMatchObject({ id: "c-1", saldoPendiente: 90000 });
    await expect(uc.ejecutar("nada", { id: "a", rol: "ADMIN" })).rejects.toThrow(NotFoundError);
    await expect(uc.ejecutar("c-1", { id: "t", rol: "TECNICO" })).rejects.toThrow(ForbiddenError);
  });
});

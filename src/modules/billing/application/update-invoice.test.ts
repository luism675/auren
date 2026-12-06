import { describe, expect, it } from "vitest";
import { ForbiddenError, ValidationError } from "@/shared/domain/errors";
import { Cobro } from "../domain/charge";
import { InMemoryCobroRepository } from "../infrastructure/in-memory-charge-repository";
import { ActualizarNumeroFactura } from "./update-invoice";

describe("ActualizarNumeroFactura", () => {
  it("actualiza número de factura en cobro emitido y rechaza COTIZADO o TECNICO", async () => {
    const repo = new InMemoryCobroRepository();
    await repo.guardar(
      Cobro.crearPendiente({
        id: "c-1",
        ordenId: "o-1",
        ordenNumero: 1001,
        clienteNombre: "Cliente Uno",
        clienteTelefono: "3001112233",
        servicioNombre: "Fumigación",
        fechaServicio: null,
        valor: 150000,
      }),
    );
    await repo.guardar(
      Cobro.restaurar({
        id: "c-cot",
        cobroId: null,
        ordenId: "o-2",
        ordenNumero: 1002,
        ordenEstado: "POR_CONFIRMAR",
        estadoCaja: "COTIZADO",
        clienteNombre: "Cliente Dos",
        clienteTelefono: "3002223344",
        servicioNombre: "Fumigación",
        fechaServicio: null,
        valor: 150000,
        valorPagado: 0,
        metodo: null,
        referencia: null,
        numeroFactura: null,
        facturaRuta: null,
        pagadoEn: null,
      }),
    );

    const uc = new ActualizarNumeroFactura(repo);
    const actualizado = await uc.ejecutar(
      "c-1",
      { numeroFactura: "FE-999" },
      { id: "admin-1", rol: "ADMIN" },
    );
    expect(actualizado.numeroFactura).toBe("FE-999");

    await expect(
      uc.ejecutar("c-cot", { numeroFactura: "FE-1" }, { id: "admin-1", rol: "ADMIN" }),
    ).rejects.toThrow(ValidationError);

    await expect(
      uc.ejecutar("c-1", { numeroFactura: "FE-2" }, { id: "tec-1", rol: "TECNICO" }),
    ).rejects.toThrow(ForbiddenError);
  });
});

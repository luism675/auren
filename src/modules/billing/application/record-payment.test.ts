import { describe, expect, it } from "vitest";
import type { Clock } from "@/shared/application/clock";
import { ConflictError, ForbiddenError, ValidationError } from "@/shared/domain/errors";
import { Cobro } from "../domain/charge";
import { InMemoryCobroRepository } from "../infrastructure/in-memory-charge-repository";
import { RegistrarPago } from "./record-payment";

const clock: Clock = { ahora: () => new Date("2026-11-21T16:00:00.000Z") };

describe("RegistrarPago", () => {
  it("soporta pagos parciales hasta completar el saldo y rechaza duplicado, exceso, COTIZADO o TECNICO", async () => {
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
        ordenEstado: "CONFIRMADA",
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
        pagadoEn: null,
      }),
    );

    const uc = new RegistrarPago(repo, clock);

    const abono = await uc.ejecutar(
      "c-1",
      { monto: 60000, metodo: "EFECTIVO", referencia: "ABN-1", numeroFactura: "", pagadoEn: "" },
      { id: "asesor-1", rol: "ASESOR" },
    );
    expect(abono.estadoCaja).toBe("PARCIAL");
    expect(abono.valorPagado).toBe(60000);
    expect(abono.saldoPendiente).toBe(90000);

    await expect(
      uc.ejecutar(
        "c-1",
        { monto: 100000, metodo: "TRANSFERENCIA", referencia: "", numeroFactura: "", pagadoEn: "" },
        { id: "asesor-1", rol: "ASESOR" },
      ),
    ).rejects.toThrow(ValidationError);

    const pagado = await uc.ejecutar(
      "c-1",
      { monto: 90000, metodo: "TRANSFERENCIA", referencia: "TRF-1", numeroFactura: "FE-10", pagadoEn: "" },
      { id: "asesor-1", rol: "ASESOR" },
    );
    expect(pagado.estadoCaja).toBe("PAGADO");
    expect(pagado.valorPagado).toBe(150000);
    expect(pagado.saldoPendiente).toBe(0);
    expect(pagado.pagadoEn).toBe("2026-11-21T16:00:00.000Z");

    await expect(
      uc.ejecutar(
        "c-1",
        { metodo: "EFECTIVO", referencia: "", numeroFactura: "", pagadoEn: "" },
        { id: "asesor-1", rol: "ASESOR" },
      ),
    ).rejects.toThrow(ConflictError);

    await expect(
      uc.ejecutar(
        "c-cot",
        { metodo: "EFECTIVO", referencia: "", numeroFactura: "", pagadoEn: "" },
        { id: "asesor-1", rol: "ASESOR" },
      ),
    ).rejects.toThrow(ValidationError);

    await expect(
      uc.ejecutar(
        "c-1",
        { metodo: "EFECTIVO", referencia: "", numeroFactura: "", pagadoEn: "" },
        { id: "tec-1", rol: "TECNICO" },
      ),
    ).rejects.toThrow(ForbiddenError);
  });
});

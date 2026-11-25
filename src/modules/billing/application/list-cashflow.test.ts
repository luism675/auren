import { describe, expect, it } from "vitest";
import { ForbiddenError } from "@/shared/domain/errors";
import { Cobro } from "../domain/charge";
import { InMemoryCobroRepository } from "../infrastructure/in-memory-charge-repository";
import { ListarMovimientosCaja } from "./list-cashflow";

describe("ListarMovimientosCaja", () => {
  it("calcula resumen financiero con pagos parciales y ordena PENDIENTE -> PARCIAL -> PAGADO -> COTIZADO", async () => {
    const repo = new InMemoryCobroRepository();
    await repo.guardar(
      Cobro.restaurar({
        id: "c-1",
        cobroId: "c-1",
        ordenId: "o-1",
        ordenNumero: 1001,
        ordenEstado: "COMPLETADA",
        estadoCaja: "PAGADO",
        clienteNombre: "Cliente Uno",
        clienteTelefono: "3001112233",
        servicioNombre: "Fumigación",
        fechaServicio: null,
        valor: 120000,
        valorPagado: 120000,
        metodo: "EFECTIVO",
        referencia: null,
        numeroFactura: null,
        pagadoEn: "2026-11-20T15:00:00.000Z",
      }),
    );
    await repo.guardar(
      Cobro.restaurar({
        id: "c-3",
        cobroId: "c-3",
        ordenId: "o-3",
        ordenNumero: 1003,
        ordenEstado: "COMPLETADA",
        estadoCaja: "PARCIAL",
        clienteNombre: "Cliente Tres",
        clienteTelefono: "3003334455",
        servicioNombre: "Desratización",
        fechaServicio: null,
        valor: 300000,
        valorPagado: 100000,
        metodo: "TRANSFERENCIA",
        referencia: "ABN-3",
        numeroFactura: null,
        pagadoEn: "2026-11-20T16:00:00.000Z",
      }),
    );
    await repo.guardar(
      Cobro.crearPendiente({
        id: "c-2",
        ordenId: "o-2",
        ordenNumero: 1002,
        clienteNombre: "Cliente Dos",
        clienteTelefono: "3002223344",
        servicioNombre: "Roedores",
        fechaServicio: null,
        valor: 200000,
      }),
    );

    const uc = new ListarMovimientosCaja(repo);
    const res = await uc.ejecutar({}, { id: "asesor-1", rol: "ASESOR" });

    expect(res.items.map((i) => i.estadoCaja)).toEqual(["PENDIENTE", "PARCIAL", "PAGADO"]);
    expect(res.resumen.enCaja).toBe(220000);
    expect(res.resumen.porCobrar).toBe(400000);
    expect(res.resumen.parciales).toBe(1);
    expect(res.resumen.totalProyectado).toBe(620000);

    await expect(uc.ejecutar({}, { id: "tec-1", rol: "TECNICO" })).rejects.toThrow(ForbiddenError);
  });
});

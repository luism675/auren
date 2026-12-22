import { describe, expect, it } from "vitest";
import { ForbiddenError } from "@/shared/domain/errors";
import { Cobro } from "../domain/charge";
import { InMemoryCobroRepository } from "../infrastructure/in-memory-charge-repository";
import { InMemoryCajaQuery } from "../infrastructure/in-memory-cashflow-query";
import { ListarMovimientosCaja } from "./list-cashflow";

const PRIMERA = { pagina: 1, porPagina: 25 };

describe("ListarMovimientosCaja", () => {
  it("calcula resumen financiero con pagos parciales y ordena PENDIENTE -> PARCIAL -> PAGADO -> COTIZADO", async () => {
    const repo = new InMemoryCobroRepository();
    await repo.guardar(
      Cobro.restaurar({
        facturaRuta: null,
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
        facturaRuta: null,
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

    const uc = new ListarMovimientosCaja(new InMemoryCajaQuery(repo));
    const res = await uc.ejecutar({}, PRIMERA, { id: "asesor-1", rol: "ASESOR" });

    expect(res.items.map((i) => i.estadoCaja)).toEqual(["PENDIENTE", "PARCIAL", "PAGADO"]);
    expect(res.resumen.enCaja).toBe(220000);
    expect(res.resumen.porCobrar).toBe(400000);
    expect(res.resumen.parciales).toBe(1);
    expect(res.resumen.totalProyectado).toBe(620000);

    await expect(uc.ejecutar({}, PRIMERA, { id: "tec-1", rol: "TECNICO" })).rejects.toThrow(ForbiddenError);
  });

  it("busca por referencia de abonos e imputa diferencia legacy en porMetodo para cuadrar con enCaja", async () => {
    const repo = new InMemoryCobroRepository();
    await repo.guardar(
      Cobro.restaurar({
        facturaRuta: null,
        id: "c-legacy",
        cobroId: "c-legacy",
        ordenId: "o-legacy",
        ordenNumero: 2001,
        ordenEstado: "COMPLETADA",
        estadoCaja: "PARCIAL",
        clienteNombre: "Cliente Legacy",
        clienteTelefono: "3004445566",
        servicioNombre: "Control plagas",
        fechaServicio: null,
        valor: 300000,
        valorPagado: 200000,
        metodo: "EFECTIVO",
        referencia: null,
        numeroFactura: null,
        pagadoEn: "2026-11-22T15:00:00.000Z",
        abonos: [
          {
            id: "ab-1",
            monto: 80000,
            metodo: "TRANSFERENCIA",
            referencia: "REF-ABONO-99",
            pagadoEn: "2026-11-22T15:00:00.000Z",
          },
        ],
      }),
    );

    const uc = new ListarMovimientosCaja(new InMemoryCajaQuery(repo));
    const res = await uc.ejecutar({}, PRIMERA, { id: "admin-1", rol: "ADMIN" });

    const sumaPorMetodo = res.resumen.porMetodo.reduce((acc, item) => acc + item.total, 0);
    expect(res.resumen.enCaja).toBe(200000);
    expect(sumaPorMetodo).toBe(res.resumen.enCaja);
    expect(res.resumen.porMetodo.find((m) => m.metodo === "TRANSFERENCIA")?.total).toBe(80000);
    expect(res.resumen.porMetodo.find((m) => m.metodo === "EFECTIVO")?.total).toBe(120000);

    const porReferenciaAbono = await uc.ejecutar(
      { q: "ref-abono-99" },
      PRIMERA,
      { id: "admin-1", rol: "ADMIN" },
    );
    expect(porReferenciaAbono.items).toHaveLength(1);
    expect(porReferenciaAbono.items[0]?.id).toBe("c-legacy");
  });

  it("filtra, busca sin tildes y conserva el total y el resumen global en cualquier página", async () => {
    const repo = new InMemoryCobroRepository();
    for (let n = 1; n <= 5; n += 1) {
      await repo.guardar(
        Cobro.crearPendiente({
          id: `c-${n}`,
          ordenId: `o-${n}`,
          ordenNumero: n,
          clienteNombre: n <= 3 ? "José Núñez" : "Marta Ruiz",
          clienteTelefono: "3001112233",
          servicioNombre: "Fumigación",
          fechaServicio: null,
          valor: 1000,
        }),
      );
    }
    const uc = new ListarMovimientosCaja(new InMemoryCajaQuery(repo));
    const admin = { id: "admin-1", rol: "ADMIN" as const };

    const segunda = await uc.ejecutar({ q: "jose nunez" }, { pagina: 2, porPagina: 2 }, admin);
    expect(segunda).toMatchObject({ total: 3, pagina: 2, porPagina: 2 });
    expect(segunda.items.map((i) => i.id)).toEqual(["c-1"]);
    expect(segunda.resumen.porCobrar).toBe(5000);

    const fuera = await uc.ejecutar({}, { pagina: 9, porPagina: 2 }, admin);
    expect(fuera.items).toEqual([]);
    expect(fuera.total).toBe(5);

    const pagados = await uc.ejecutar({ estadoCaja: "PAGADO" }, PRIMERA, admin);
    expect(pagados.total).toBe(0);
    const efectivo = await uc.ejecutar({ metodo: "EFECTIVO" }, PRIMERA, admin);
    expect(efectivo.total).toBe(0);
  });
});

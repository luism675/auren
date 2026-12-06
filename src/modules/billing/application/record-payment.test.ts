import { describe, expect, it } from "vitest";
import type { Clock } from "@/shared/application/clock";
import { ConflictError, ForbiddenError, ValidationError } from "@/shared/domain/errors";
import { registrarPagoSchema } from "../contracts";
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
        facturaRuta: null,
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

  it("registra pagos mixtos (efectivo + transferencia) validando la suma contra el saldo", async () => {
    const repo = new InMemoryCobroRepository();
    await repo.guardar(
      Cobro.crearPendiente({
        id: "c-mix",
        ordenId: "o-mix",
        ordenNumero: 1003,
        clienteNombre: "Cliente Mixto",
        clienteTelefono: "3003334455",
        servicioNombre: "Desratización",
        fechaServicio: null,
        valor: 200000,
      }),
    );

    const uc = new RegistrarPago(repo, clock);

    await expect(
      uc.ejecutar(
        "c-mix",
        {
          abonos: [
            { monto: 120000, metodo: "EFECTIVO", referencia: "" },
            { monto: 90000, metodo: "TRANSFERENCIA", referencia: "TRF-99" },
          ],
          referencia: "",
          numeroFactura: "",
          pagadoEn: "",
        },
        { id: "admin-1", rol: "ADMIN" },
      ),
    ).rejects.toThrow(ValidationError);

    const mixto = await uc.ejecutar(
      "c-mix",
      {
        abonos: [
          { monto: 120000, metodo: "EFECTIVO", referencia: "" },
          { monto: 80000, metodo: "TRANSFERENCIA", referencia: "TRF-99" },
        ],
        referencia: "",
        numeroFactura: "FE-99",
        pagadoEn: "",
      },
      { id: "admin-1", rol: "ADMIN" },
    );
    expect(mixto.estadoCaja).toBe("PAGADO");
    expect(mixto.valorPagado).toBe(200000);
    expect(mixto.esPagoMixto).toBe(true);
    expect(mixto.abonos).toHaveLength(2);
  });

  it("valida facturaRuta en registrarPagoSchema y RegistrarPago rechazando javascript: y strings arbitrarios", async () => {
    const base = {
      metodo: "EFECTIVO" as const,
      referencia: "",
      numeroFactura: "",
      pagadoEn: "",
    };

    expect(registrarPagoSchema.safeParse(base).success).toBe(true);
    expect(
      registrarPagoSchema.safeParse({
        ...base,
        facturaRuta: "/api/uploads/facturas/comp-1.png",
      }).success,
    ).toBe(true);
    expect(
      registrarPagoSchema.safeParse({
        ...base,
        facturaRuta: "https://cdn.example.com/comp-1.png",
      }).success,
    ).toBe(true);
    expect(
      registrarPagoSchema.safeParse({
        ...base,
        facturaRuta: "data:image/jpeg;base64,abc123",
      }).success,
    ).toBe(true);

    expect(
      registrarPagoSchema.safeParse({
        ...base,
        facturaRuta: "javascript:alert(1)",
      }).success,
    ).toBe(false);
    expect(
      registrarPagoSchema.safeParse({
        ...base,
        facturaRuta: "ruta-invalida",
      }).success,
    ).toBe(false);

    const repo = new InMemoryCobroRepository();
    await repo.guardar(
      Cobro.crearPendiente({
        id: "c-ruta",
        ordenId: "o-ruta",
        ordenNumero: 1004,
        clienteNombre: "Cliente Ruta",
        clienteTelefono: "3004445566",
        servicioNombre: "Fumigación",
        fechaServicio: null,
        valor: 100000,
      }),
    );
    const uc = new RegistrarPago(repo, clock);
    await expect(
      uc.ejecutar(
        "c-ruta",
        { ...base, facturaRuta: "javascript:alert(1)" },
        { id: "admin-1", rol: "ADMIN" },
      ),
    ).rejects.toThrow(ValidationError);
  });
});

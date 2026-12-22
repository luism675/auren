import { beforeEach, describe, expect, it, vi } from "vitest";

const movimiento = {
  id: "c-1",
  cobroId: "c-1",
  ordenNumero: 7,
  clienteNombre: "Ana",
  estadoCaja: "PENDIENTE",
  valorPagado: 0,
};
const listar = vi.fn();
const obtener = vi.fn(async () => movimiento);
const registrarPago = vi.fn(async () => ({ ...movimiento, estadoCaja: "PAGADO", valorPagado: 100 }));
const auditar = vi.fn<(evento: unknown) => Promise<void>>(async () => {});

vi.mock("./composition", () => ({
  makeBilling: () => ({
    listarMovimientosCaja: { ejecutar: listar },
    obtenerMovimientoCaja: { ejecutar: obtener },
    registrarPago: { ejecutar: registrarPago },
  }),
}));
vi.mock("@/modules/identity", () => ({
  requireRole: async () => ({ id: "admin-1", rol: "ADMIN" }),
}));
vi.mock("@/modules/audit", () => ({ makeAuditoriaRecorder: () => ({ registrar: auditar }) }));

const { cobroPago, cobros } = await import("./server");

describe("handlers de cobros", () => {
  beforeEach(() => vi.clearAllMocks());

  it("registrar un pago audita el antes buscando ese cobro, sin listar la caja", async () => {
    const req = new Request("http://localhost/api/cobros/c-1/pago", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ monto: 100, metodo: "EFECTIVO", pagadoEn: "" }),
    });
    const res = await cobroPago.POST(req, { params: Promise.resolve({ id: "c-1" }) });

    expect(res.ok).toBe(true);
    expect(listar).not.toHaveBeenCalled();
    expect(obtener).toHaveBeenCalledWith("c-1", { id: "admin-1", rol: "ADMIN" });
    expect(auditar.mock.calls[0]?.[0]).toMatchObject({
      antes: { estadoCaja: "PENDIENTE", valorPagado: 0 },
      despues: { estadoCaja: "PAGADO", valorPagado: 100 },
    });
  });

  it("lista con paginación por defecto y rechaza una página inválida", async () => {
    listar.mockResolvedValue({ items: [] });
    const ctx = { params: Promise.resolve({}) };

    await cobros.GET(new Request("http://localhost/api/cobros?metodo=TARJETA"), ctx);
    expect(listar).toHaveBeenCalledWith(
      { q: undefined, estadoCaja: "TODOS", metodo: "TARJETA" },
      { pagina: 1, porPagina: 25 },
      { id: "admin-1", rol: "ADMIN" },
    );

    const res = await cobros.GET(new Request("http://localhost/api/cobros?pagina=0"), ctx);
    expect(res.status).toBe(422);
    expect(listar).toHaveBeenCalledTimes(1);
  });
});

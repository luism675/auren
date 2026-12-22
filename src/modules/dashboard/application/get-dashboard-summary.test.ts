import { describe, expect, it } from "vitest";
import type { Clock } from "@/shared/application/clock";
import { ForbiddenError } from "@/shared/domain/errors";
import type {
  DashboardCobros,
  DashboardCobrosQuery,
  DashboardOrdenes,
  DashboardOrdenItem,
  DashboardOrdenesQuery,
  DashboardRetencionQuery,
  DashboardRetencionResumen,
} from "../domain/dashboard-ports";
import { ObtenerResumenDashboard } from "./get-dashboard-summary";

const SIN_ORDENES: DashboardOrdenes = {
  agenda: [],
  porEstado: [],
  clientesAtendidos: 0,
  ticket: { suma: 0, cantidad: 0 },
  porServicio: [],
  activasSinTecnico: 0,
};
const SIN_COBROS: DashboardCobros = {
  cobrado: 0,
  cobradoEnRango: 0,
  porCobrar: 0,
  porCobrarCantidad: 0,
};

function crearUseCase(params: {
  ordenes?: DashboardOrdenes;
  cobros?: DashboardCobros;
  rangos?: { desde: Date; hasta: Date }[];
  retencion?: DashboardRetencionResumen;
  ahora?: Date;
}) {
  const ordenesQuery: DashboardOrdenesQuery = {
    obtenerEstadisticas: async (rango) => {
      params.rangos?.push(rango);
      return params.ordenes ?? SIN_ORDENES;
    },
  };
  const cobrosQuery: DashboardCobrosQuery = {
    obtenerTotales: async (rango) => {
      params.rangos?.push(rango);
      return params.cobros ?? SIN_COBROS;
    },
  };
  const retencionQuery: DashboardRetencionQuery = {
    obtenerResumen: async () =>
      params.retencion ?? {
        porVencerTotal: 0,
        vencidosCount: 0,
        inconformesSinAtender: 0,
      },
  };
  const clock: Clock = {
    ahora: () => params.ahora ?? new Date("2026-11-26T15:00:00.000Z"),
  };

  return new ObtenerResumenDashboard(ordenesQuery, cobrosQuery, retencionQuery, clock);
}

describe("ObtenerResumenDashboard", () => {
  it("calcula el resumen del día, acumulado histórico y alertas en orden", async () => {
    const ahora = new Date("2026-11-26T18:00:00.000Z"); // 13:00 en Bogotá

    const agenda: DashboardOrdenItem[] = [
      {
        id: "ord-2",
        numero: 102,
        estado: "COMPLETADA",
        fechaProgramada: "2026-11-26T13:00:00.000Z", // 08:00 Bogotá (hoy)
        valorCotizado: 180000,
        descuentoValor: 0,
        cliente: { id: "cli-2", nombre: "Panadería La Espiga" },
        sede: { municipio: "Bello" },
        servicio: { id: "srv-2", nombre: "Desinfección de tanques" },
        tecnico: { nombre: "Carlos Ramírez" },
      },
      {
        id: "ord-1",
        numero: 101,
        estado: "CONFIRMADA",
        fechaProgramada: "2026-11-26T19:30:00.000Z", // 14:30 Bogotá (hoy)
        valorCotizado: 250000,
        descuentoValor: 50000,
        cliente: { id: "cli-1", nombre: "Restaurante El Sol" },
        sede: { municipio: "Medellín" },
        servicio: { id: "srv-1", nombre: "Fumigación comercial" },
        tecnico: null,
      },
      {
        id: "ord-3",
        numero: 103,
        estado: "CANCELADA",
        fechaProgramada: "2026-11-26T21:00:00.000Z", // 16:00 Bogotá (hoy)
        valorCotizado: 300000,
        descuentoValor: 0,
        cliente: { id: "cli-3", nombre: "Hotel Central" },
        sede: { municipio: "Envigado" },
        servicio: { id: "srv-3", nombre: "Control de roedores" },
        tecnico: null,
      },
    ];
    const ordenes: DashboardOrdenes = {
      agenda,
      porEstado: [
        { estado: "CANCELADA", cantidad: 1, valor: 300000 },
        { estado: "COMPLETADA", cantidad: 2, valor: 580000 },
        { estado: "CONFIRMADA", cantidad: 1, valor: 200000 },
      ],
      clientesAtendidos: 1,
      ticket: { suma: 780000, cantidad: 3 },
      porServicio: [
        { servicioId: "srv-1", nombre: "Fumigación comercial", ordenes: 2, valor: 600000 },
        { servicioId: "srv-2", nombre: "Desinfección de tanques", ordenes: 1, valor: 180000 },
      ],
      activasSinTecnico: 1,
    };
    const cobros: DashboardCobros = {
      cobrado: 330000,
      cobradoEnRango: 180000,
      porCobrar: 250000,
      porCobrarCantidad: 1,
    };
    const rangos: { desde: Date; hasta: Date }[] = [];

    const retencion: DashboardRetencionResumen = {
      porVencerTotal: 5,
      vencidosCount: 2,
      inconformesSinAtender: 1,
    };

    const uc = crearUseCase({ ordenes, cobros, retencion, ahora, rangos });
    const res = await uc.ejecutar({ id: "admin-1", rol: "ADMIN" });

    // El día de Bogotá va de 05:00 UTC a 05:00 UTC del día siguiente.
    const dia = {
      desde: new Date("2026-11-26T05:00:00.000Z"),
      hasta: new Date("2026-11-27T05:00:00.000Z"),
    };
    expect(rangos).toEqual([dia, dia]);

    expect(res.hoy.fecha).toBe("2026-11-26T17:00:00.000Z");
    expect(res.hoy.total).toBe(3);
    expect(res.hoy.pendientes).toBe(1);
    expect(res.hoy.enProceso).toBe(0);
    expect(res.hoy.finalizadas).toBe(1);
    expect(res.hoy.canceladas).toBe(1);
    expect(res.hoy.valor).toBe(380000); // 200k + 180k, excluye cancelada
    expect(res.hoy.cobrado).toBe(180000);
    expect(res.hoy.agenda.map((a) => a.numero)).toEqual([102, 101, 103]);
    expect(res.hoy.agenda.map((a) => a.hora)).toEqual(["08:00", "14:30", "16:00"]);

    expect(res.total.ordenes).toBe(4);
    expect(res.total.finalizadas).toBe(2);
    expect(res.total.canceladas).toBe(1);
    expect(res.total.valorCotizado).toBe(780000); // 200k + 180k + 400k
    expect(res.total.cobrado).toBe(330000);
    expect(res.total.porCobrar).toBe(250000);
    expect(res.total.clientesAtendidos).toBe(1); // cli-2 único en COMPLETADA
    expect(res.total.ticketPromedio).toBe(260000); // (200k + 180k + 400k) / 3
    expect(res.total.tasaFinalizacion).toBe(50);

    expect(res.total.porServicio[0]).toEqual({
      servicioId: "srv-1",
      nombre: "Fumigación comercial",
      ordenes: 2,
      valor: 600000,
    });

    expect(res.alertas.map((a) => a.id)).toEqual([
      "cobros",
      "por-vencer",
      "valoraciones",
      "sin-tecnico",
    ]);
    expect(res.alertas[0]).toMatchObject({
      id: "cobros",
      tono: "warning",
      cantidad: 1,
      monto: 250000,
    });
    expect(res.alertas[1]).toMatchObject({
      id: "por-vencer",
      tono: "destructive",
      cantidad: 5,
    });
    expect(res.alertas[3]).toMatchObject({
      id: "sin-tecnico",
      tono: "info",
      cantidad: 1,
    });
  });

  it("devuelve ceros y sin alertas cuando la base está vacía", async () => {
    const uc = crearUseCase({ ahora: new Date("2026-11-26T15:00:00.000Z") });
    const res = await uc.ejecutar({ id: "asesor-1", rol: "ASESOR" });

    expect(res.hoy).toEqual({
      fecha: "2026-11-26T17:00:00.000Z",
      total: 0,
      pendientes: 0,
      enProceso: 0,
      finalizadas: 0,
      canceladas: 0,
      valor: 0,
      cobrado: 0,
      agenda: [],
    });
    expect(res.total.ordenes).toBe(0);
    expect(res.total.ticketPromedio).toBe(0);
    expect(res.total.tasaFinalizacion).toBe(0);
    expect(res.total.porServicio).toEqual([]);
    expect(res.total.porEstado).toHaveLength(6);
    expect(res.alertas).toEqual([]);
  });

  it("rechaza el acceso al rol TECNICO con ForbiddenError", async () => {
    const uc = crearUseCase({});
    await expect(uc.ejecutar({ id: "tec-1", rol: "TECNICO" })).rejects.toThrow(ForbiddenError);
  });
});

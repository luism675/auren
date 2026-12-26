import type { TecnicoResumenDto } from "@/modules/identity/contracts";
import type { OrdenListaDto, OrdenesListResponse } from "../../contracts";

export type CalendarioDatasetMode = "demo" | "worst" | "empty" | "one" | "thousand";

function isoAtBogotaOffset(daysOffset: number, hour: number, minute = 0): string {
  const now = new Date();
  return new Date(
    Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() + daysOffset, hour + 5, minute, 0),
  ).toISOString();
}

export const WORST_CASE_TECNICOS: TecnicoResumenDto[] = [
  { id: "tec-1", nombre: "Aleksandra", apellido: "Wiśniewska-Kowalczyk", telefono: "3001112233" },
  { id: "tec-2", nombre: "Christopher Alexander", apellido: "Montgomery III", telefono: "3102223344" },
  { id: "tec-3", nombre: "Jo", apellido: "", telefono: null },
  { id: "tec-4", nombre: "🦊 Fox", apellido: "O'Brien-Ó Súilleabháin", telefono: "3203334455" },
];

const LONG_OBSERVACIONES =
  "Acceso por portería norte únicamente entre 06:30 y 08:00 con planilla de seguridad social vigente, casco dieléctrico y ficha técnica del producto aplicado. ".repeat(12);

const WORST_ITEMS: OrdenListaDto[] = [
  {
    id: "worst-1",
    numero: 1000001,
    estado: "CONFIRMADA",
    fechaProgramada: isoAtBogotaOffset(0, 7, 30),
    valorCotizado: 12345678,
    descuentoValor: 500000,
    totalFinal: 11845678,
    cuponCodigo: "VERANO-CORPORATIVO-EMPRESARIAL-2026-PROMO",
    metodoPagoAcordado: "TRANSFERENCIA",
    estadoPago: "PARCIAL",
    valorPagado: 4500000,
    saldoPendiente: 7345678,
    observaciones: LONG_OBSERVACIONES,
    proximaVisita: isoAtBogotaOffset(30, 9, 0),
    solicitadaPorCliente: false,
    createdAt: isoAtBogotaOffset(-3, 10, 0),
    cliente: { id: "cli-w1", nombre: "Aleksandra Wiśniewska-Kowalczyk", telefono: "3001234567" },
    sede: {
      id: "sede-w1",
      nombre: "Bodega Logística Zona Franca Metropolitana Etapa IV",
      direccion: "Carrera 43A # 1-50 Torre Empresarial Sur Piso 14 Oficina 1408",
      municipio: "Medellín",
      linkMaps: "https://example.com/workspaces/acme/projects/q3-launch/docs/9f8e7d6c5b4a?tab=comments&filter=unresolved",
    },
    servicio: {
      id: "srv-w1",
      nombre: "Control integral de plagas y desinfección termonebulizada de bodegas industriales",
    },
    tecnico: { id: "tec-1", nombre: "Aleksandra Wiśniewska-Kowalczyk" },
  },
  {
    id: "worst-2",
    numero: 1000002,
    estado: "EN_EJECUCION",
    fechaProgramada: isoAtBogotaOffset(0, 9, 0),
    valorCotizado: 350000,
    descuentoValor: 0,
    totalFinal: 350000,
    cuponCodigo: null,
    metodoPagoAcordado: "EFECTIVO",
    estadoPago: "PENDIENTE",
    valorPagado: 0,
    saldoPendiente: 350000,
    observaciones: "<script>alert(1)</script> &amp; **urgente**",
    proximaVisita: null,
    solicitadaPorCliente: false,
    createdAt: isoAtBogotaOffset(-2, 11, 0),
    cliente: { id: "cli-w2", nombre: "Christopher Alexander Montgomery III", telefono: "3109876543" },
    sede: { id: "sede-w2", nombre: null, direccion: "Calle 100 # 19-61", municipio: "Bogotá D.C.", linkMaps: null },
    servicio: { id: "srv-w2", nombre: "Desratización perimetral" },
    tecnico: null,
  },
  {
    id: "worst-3",
    numero: 1000003,
    estado: "POR_CONFIRMAR",
    fechaProgramada: isoAtBogotaOffset(0, 11, 15),
    valorCotizado: null,
    descuentoValor: 0,
    totalFinal: null,
    cuponCodigo: null,
    metodoPagoAcordado: null,
    estadoPago: "PENDIENTE",
    valorPagado: 0,
    saldoPendiente: null,
    observaciones: "Línea uno\nLínea dos\nLínea tres",
    proximaVisita: null,
    solicitadaPorCliente: false,
    createdAt: isoAtBogotaOffset(-1, 8, 0),
    cliente: { id: "cli-w3", nombre: "Đặng Thị Ngọc Hân", telefono: "3205550199" },
    sede: { id: "sede-w3", nombre: "Planta Alimentos", direccion: "Autopista Sur Km 12", municipio: "Itagüí", linkMaps: null },
    servicio: { id: "srv-w3", nombre: "Aspersión residual preventiva" },
    tecnico: { id: "tec-3", nombre: "Jo" },
  },
  {
    id: "worst-4",
    numero: 4,
    estado: "REPROGRAMADA",
    fechaProgramada: isoAtBogotaOffset(0, 14, 0),
    valorCotizado: 180000,
    descuentoValor: 0,
    totalFinal: 180000,
    cuponCodigo: null,
    metodoPagoAcordado: "TARJETA",
    estadoPago: "PAGADO",
    valorPagado: 180000,
    saldoPendiente: 0,
    observaciones: null,
    proximaVisita: isoAtBogotaOffset(90, 10, 0),
    solicitadaPorCliente: false,
    createdAt: isoAtBogotaOffset(-4, 15, 0),
    cliente: { id: "cli-w4", nombre: "王秀英", telefono: "3154443322" },
    sede: { id: "sede-w4", nombre: "Local 102", direccion: "Av. El Poblado # 10-20", municipio: "Medellín", linkMaps: null },
    servicio: { id: "srv-w4", nombre: "Control de cucaracha alemana" },
    tecnico: { id: "tec-4", nombre: "🦊 Fox O'Brien-Ó Súilleabháin" },
  },
  {
    id: "worst-5",
    numero: 5,
    estado: "COMPLETADA",
    fechaProgramada: isoAtBogotaOffset(0, 16, 45),
    valorCotizado: 220000,
    descuentoValor: 0,
    totalFinal: 220000,
    cuponCodigo: null,
    metodoPagoAcordado: "OTRO",
    estadoPago: "PAGADO",
    valorPagado: 220000,
    saldoPendiente: 0,
    observaciones: "",
    proximaVisita: null,
    solicitadaPorCliente: false,
    createdAt: isoAtBogotaOffset(-5, 9, 0),
    cliente: { id: "cli-w5", nombre: "نور الهدى عبد الرحمن", telefono: "3012223344" },
    sede: { id: "sede-w5", nombre: "Sede Principal", direccion: "Calle 72 # 10-07", municipio: "Bogotá D.C.", linkMaps: null },
    servicio: { id: "srv-w5", nombre: "Fumigación residencial" },
    tecnico: { id: "tec-2", nombre: "Christopher Alexander Montgomery III" },
  },
  {
    id: "worst-6",
    numero: 6,
    estado: "CANCELADA",
    fechaProgramada: isoAtBogotaOffset(1, 23, 30),
    valorCotizado: 95000,
    descuentoValor: 0,
    totalFinal: 95000,
    cuponCodigo: null,
    metodoPagoAcordado: "EFECTIVO",
    estadoPago: "PENDIENTE",
    valorPagado: 0,
    saldoPendiente: 95000,
    observaciones: "Cancelada por lluvia",
    proximaVisita: null,
    solicitadaPorCliente: false,
    createdAt: isoAtBogotaOffset(-1, 14, 0),
    cliente: { id: "cli-w6", nombre: "J", telefono: "3000000000" },
    sede: { id: "sede-w6", nombre: null, direccion: "Cra 7 # 1-1", municipio: "Cali", linkMaps: null },
    servicio: { id: "srv-w6", nombre: "Control de hormigas" },
    tecnico: null,
  },
  {
    id: "worst-7",
    numero: 7,
    estado: "POR_CONFIRMAR",
    fechaProgramada: null,
    valorCotizado: 150000,
    descuentoValor: 0,
    totalFinal: 150000,
    cuponCodigo: null,
    metodoPagoAcordado: null,
    estadoPago: "PENDIENTE",
    valorPagado: 0,
    saldoPendiente: 150000,
    observaciones: null,
    proximaVisita: null,
    solicitadaPorCliente: false,
    createdAt: isoAtBogotaOffset(0, 8, 0),
    cliente: { id: "cli-w7", nombre: "María José de la Cruz y Fernández", telefono: "3128889900" },
    sede: { id: "sede-w7", nombre: "Casa Campestre", direccion: "Vereda El Retiro Km 4", municipio: "El Retiro", linkMaps: null },
    servicio: { id: "srv-w7", nombre: "Inspección inicial" },
    tecnico: null,
  },
];

function buildThousandOrdenes(): OrdenListaDto[] {
  const estados: OrdenListaDto["estado"][] = [
    "POR_CONFIRMAR",
    "CONFIRMADA",
    "EN_EJECUCION",
    "COMPLETADA",
    "REPROGRAMADA",
    "CANCELADA",
  ];
  return Array.from({ length: 1050 }, (_, idx) => {
    const base = WORST_ITEMS[idx % WORST_ITEMS.length]!;
    return {
      ...base,
      id: `thousand-${idx + 1}`,
      numero: 2000 + idx + 1,
      estado: estados[idx % estados.length]!,
      fechaProgramada: idx % 25 === 0 ? null : isoAtBogotaOffset((idx % 28) - 10, 7 + (idx % 11), (idx * 15) % 60),
    };
  });
}

export function getCalendarioFixture(
  mode: CalendarioDatasetMode,
): { ordenes: OrdenesListResponse; tecnicos: TecnicoResumenDto[] } | null {
  if (mode === "demo") return null;
  if (mode === "empty") {
    return {
      ordenes: {
        items: [],
        total: 0,
        resumen: { hoy: 0, porConfirmar: 0, solicitudesClientes: 0, confirmadas: 0, enEjecucion: 0, valorCotizadoTotal: 0 },
      },
      tecnicos: [],
    };
  }
  if (mode === "one") {
    return {
      ordenes: {
        items: [WORST_ITEMS[0]!, WORST_ITEMS[6]!],
        total: 2,
        resumen: { hoy: 1, porConfirmar: 1, solicitudesClientes: 0, confirmadas: 1, enEjecucion: 0, valorCotizadoTotal: 12495678 },
      },
      tecnicos: [WORST_CASE_TECNICOS[0]!],
    };
  }
  if (mode === "thousand") {
    const items = buildThousandOrdenes();
    return {
      ordenes: {
        items,
        total: items.length,
        resumen: { hoy: 38, porConfirmar: 175, solicitudesClientes: 0, confirmadas: 175, enEjecucion: 175, valorCotizadoTotal: 350000000 },
      },
      tecnicos: WORST_CASE_TECNICOS,
    };
  }
  return {
    ordenes: {
      items: WORST_ITEMS,
      total: WORST_ITEMS.length,
      resumen: { hoy: 5, porConfirmar: 2, solicitudesClientes: 0, confirmadas: 1, enEjecucion: 1, valorCotizadoTotal: 13340678 },
    },
    tecnicos: WORST_CASE_TECNICOS,
  };
}

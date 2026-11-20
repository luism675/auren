import { ConflictError, NotFoundError, ValidationError } from "@/shared/domain/errors";
import {
  METODOS_PAGO,
  type ActualizarFacturaDto,
  type CajaListResponse,
  type EstadoCaja,
  type FiltrosCaja,
  type MovimientoCajaDto,
  type RegistrarPagoDto,
} from "../contracts";

const bogotaDayFormatter = new Intl.DateTimeFormat("en-CA", {
  timeZone: "America/Bogota",
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
});

function bogotaIso(daysOffset: number, hour: number, minute = 0): string {
  const target = new Date(Date.now() + daysOffset * 86_400_000);
  const day = bogotaDayFormatter.format(target);
  const hh = String(hour).padStart(2, "0");
  const mm = String(minute).padStart(2, "0");
  return new Date(`${day}T${hh}:${mm}:00-05:00`).toISOString();
}

function buildSeedMovimientos(): MovimientoCajaDto[] {
  return [
    {
      id: "71111111-1111-4111-8111-111111111101",
      cobroId: "71111111-1111-4111-8111-111111111101",
      ordenId: "55555555-5555-4555-8555-555555555505",
      ordenNumero: 1005,
      ordenEstado: "FINALIZADO",
      estadoCaja: "PAGADO",
      clienteNombre: "Panadería El Trigal",
      clienteTelefono: "3203197745",
      servicioNombre: "Desinfección de tanques de agua",
      fechaServicio: bogotaIso(-2, 19, 0),
      valor: 180000,
      metodo: "TRANSFERENCIA",
      referencia: "TRF-908412",
      numeroFactura: "FE-4821",
      pagadoEn: bogotaIso(-2, 20, 15),
    },
    {
      id: "71111111-1111-4111-8111-111111111102",
      cobroId: "71111111-1111-4111-8111-111111111102",
      ordenId: "55555555-5555-4555-8555-555555555514",
      ordenNumero: 1014,
      ordenEstado: "FINALIZADO",
      estadoCaja: "PAGADO",
      clienteNombre: "Sebastián Vargas Quintero",
      clienteTelefono: "3194021178",
      servicioNombre: "Fumigación general residencial",
      fechaServicio: bogotaIso(-3, 11, 0),
      valor: 120000,
      metodo: "EFECTIVO",
      referencia: "REC-0194",
      numeroFactura: "FE-4818",
      pagadoEn: bogotaIso(-3, 12, 10),
    },
    {
      id: "71111111-1111-4111-8111-111111111103",
      cobroId: "71111111-1111-4111-8111-111111111103",
      ordenId: "55555555-5555-4555-8555-555555555591",
      ordenNumero: 998,
      ordenEstado: "FINALIZADO",
      estadoCaja: "PAGADO",
      clienteNombre: "Bodega AgroAndes",
      clienteTelefono: "3104829910",
      servicioNombre: "Desratización industrial y bodegas",
      fechaServicio: bogotaIso(-6, 9, 0),
      valor: 340000,
      metodo: "TRANSFERENCIA",
      referencia: "NEQ-552104",
      numeroFactura: "FE-4812",
      pagadoEn: bogotaIso(-5, 10, 30),
    },
    {
      id: "71111111-1111-4111-8111-111111111104",
      cobroId: "71111111-1111-4111-8111-111111111104",
      ordenId: "55555555-5555-4555-8555-555555555592",
      ordenNumero: 999,
      ordenEstado: "FINALIZADO",
      estadoCaja: "PAGADO",
      clienteNombre: "Hotel Mirador del Parque",
      clienteTelefono: "3164412090",
      servicioNombre: "Fumigación comercial restaurantes",
      fechaServicio: bogotaIso(-5, 15, 0),
      valor: 240000,
      metodo: "TARJETA",
      referencia: "POS-7741",
      numeroFactura: "FE-4815",
      pagadoEn: bogotaIso(-5, 16, 20),
    },
    {
      id: "71111111-1111-4111-8111-111111111105",
      cobroId: "71111111-1111-4111-8111-111111111105",
      ordenId: "55555555-5555-4555-8555-555555555593",
      ordenNumero: 1000,
      ordenEstado: "FINALIZADO",
      estadoCaja: "PAGADO",
      clienteNombre: "Camila Salazar Vélez",
      clienteTelefono: "3146723309",
      servicioNombre: "Fumigación general residencial",
      fechaServicio: bogotaIso(-4, 14, 0),
      valor: 120000,
      metodo: "EFECTIVO",
      referencia: null,
      numeroFactura: null,
      pagadoEn: bogotaIso(-4, 15, 5),
    },
    {
      id: "71111111-1111-4111-8111-111111111106",
      cobroId: "71111111-1111-4111-8111-111111111106",
      ordenId: "55555555-5555-4555-8555-555555555594",
      ordenNumero: 997,
      ordenEstado: "FINALIZADO",
      estadoCaja: "PENDIENTE",
      clienteNombre: "Supermercado La Economía",
      clienteTelefono: "3048126655",
      servicioNombre: "Control de roedores",
      fechaServicio: bogotaIso(-4, 8, 30),
      valor: 320000,
      metodo: null,
      referencia: null,
      numeroFactura: "FE-4819",
      pagadoEn: null,
    },
    {
      id: "71111111-1111-4111-8111-111111111107",
      cobroId: "71111111-1111-4111-8111-111111111107",
      ordenId: "55555555-5555-4555-8555-555555555595",
      ordenNumero: 996,
      ordenEstado: "FINALIZADO",
      estadoCaja: "PENDIENTE",
      clienteNombre: "Clínica Veterinaria Huellas",
      clienteTelefono: "3176098844",
      servicioNombre: "Fumigación comercial restaurantes",
      fechaServicio: bogotaIso(-2, 18, 0),
      valor: 220000,
      metodo: null,
      referencia: null,
      numeroFactura: null,
      pagadoEn: null,
    },
    {
      id: "71111111-1111-4111-8111-111111111108",
      cobroId: "71111111-1111-4111-8111-111111111108",
      ordenId: "55555555-5555-4555-8555-555555555596",
      ordenNumero: 995,
      ordenEstado: "FINALIZADO",
      estadoCaja: "PENDIENTE",
      clienteNombre: "Café Origen Andino",
      clienteTelefono: "3009182736",
      servicioNombre: "Control de gorgojo en granos y café",
      fechaServicio: bogotaIso(-1, 10, 0),
      valor: 310000,
      metodo: null,
      referencia: null,
      numeroFactura: "FE-4824",
      pagadoEn: null,
    },
    {
      id: "71111111-1111-4111-8111-111111111109",
      cobroId: "71111111-1111-4111-8111-111111111109",
      ordenId: "55555555-5555-4555-8555-555555555597",
      ordenNumero: 994,
      ordenEstado: "FINALIZADO",
      estadoCaja: "PENDIENTE",
      clienteNombre: "Lucía Giraldo Montoya",
      clienteTelefono: "3125547710",
      servicioNombre: "Erradicación de chinches y pulgas",
      fechaServicio: bogotaIso(-1, 15, 30),
      valor: 250000,
      metodo: null,
      referencia: null,
      numeroFactura: null,
      pagadoEn: null,
    },
    {
      id: "71111111-1111-4111-8111-111111111110",
      cobroId: null,
      ordenId: "55555555-5555-4555-8555-555555555501",
      ordenNumero: 1001,
      ordenEstado: "EN_PROCESO",
      estadoCaja: "COTIZADO",
      clienteNombre: "Restaurante La Fogata",
      clienteTelefono: "3005148899",
      servicioNombre: "Fumigación comercial restaurantes",
      fechaServicio: bogotaIso(0, 9, 0),
      valor: 220000,
      metodo: null,
      referencia: null,
      numeroFactura: null,
      pagadoEn: null,
    },
    {
      id: "71111111-1111-4111-8111-111111111111",
      cobroId: null,
      ordenId: "55555555-5555-4555-8555-555555555502",
      ordenNumero: 1002,
      ordenEstado: "PROGRAMADO",
      estadoCaja: "COTIZADO",
      clienteNombre: "Camila Salazar Vélez",
      clienteTelefono: "3146723309",
      servicioNombre: "Fumigación general residencial",
      fechaServicio: bogotaIso(0, 14, 30),
      valor: 120000,
      metodo: null,
      referencia: null,
      numeroFactura: null,
      pagadoEn: null,
    },
    {
      id: "71111111-1111-4111-8111-111111111112",
      cobroId: null,
      ordenId: "55555555-5555-4555-8555-555555555504",
      ordenNumero: 1004,
      ordenEstado: "NUEVO",
      estadoCaja: "COTIZADO",
      clienteNombre: "Valentina Ríos Cardona",
      clienteTelefono: "3112095588",
      servicioNombre: "Control de termitas y comején",
      fechaServicio: null,
      valor: 280000,
      metodo: null,
      referencia: null,
      numeroFactura: null,
      pagadoEn: null,
    },
    {
      id: "71111111-1111-4111-8111-111111111113",
      cobroId: null,
      ordenId: "55555555-5555-4555-8555-555555555506",
      ordenNumero: 1006,
      ordenEstado: "REPROGRAMADO",
      estadoCaja: "COTIZADO",
      clienteNombre: "Restaurante La Fogata",
      clienteTelefono: "3005148899",
      servicioNombre: "Fumigación comercial restaurantes",
      fechaServicio: bogotaIso(2, 8, 30),
      valor: 220000,
      metodo: null,
      referencia: null,
      numeroFactura: null,
      pagadoEn: null,
    },
    {
      id: "71111111-1111-4111-8111-111111111114",
      cobroId: null,
      ordenId: "55555555-5555-4555-8555-555555555512",
      ordenNumero: 1012,
      ordenEstado: "PROGRAMADO",
      estadoCaja: "COTIZADO",
      clienteNombre: "Supermercado La Economía",
      clienteTelefono: "3048126655",
      servicioNombre: "Desinfección de tanques de agua",
      fechaServicio: bogotaIso(4, 10, 30),
      valor: 260000,
      metodo: null,
      referencia: null,
      numeroFactura: null,
      pagadoEn: null,
    },
    {
      id: "71111111-1111-4111-8111-111111111115",
      cobroId: null,
      ordenId: "55555555-5555-4555-8555-555555555513",
      ordenNumero: 1013,
      ordenEstado: "PROGRAMADO",
      estadoCaja: "COTIZADO",
      clienteNombre: "Café Origen Andino",
      clienteTelefono: "3009182736",
      servicioNombre: "Control de termitas y comején",
      fechaServicio: bogotaIso(6, 9, 0),
      valor: 280000,
      metodo: null,
      referencia: null,
      numeroFactura: null,
      pagadoEn: null,
    },
  ];
}

const PRIORIDAD_ESTADO: Record<EstadoCaja, number> = {
  PENDIENTE: 0,
  PAGADO: 1,
  COTIZADO: 2,
};

const globalStore = globalThis as unknown as {
  __mockCobros?: MovimientoCajaDto[];
};

function getCobrosStore(): MovimientoCajaDto[] {
  if (!globalStore.__mockCobros) {
    globalStore.__mockCobros = buildSeedMovimientos();
  }
  return globalStore.__mockCobros;
}

function parseFechaColombiaOpcional(raw: string): string {
  const limpia = raw.trim();
  if (!limpia) return new Date().toISOString();
  const conZona = /(?:Z|[+-]\d{2}:\d{2})$/i.test(limpia) ? limpia : `${limpia}:00-05:00`;
  const parsed = new Date(conZona);
  if (Number.isNaN(parsed.getTime())) {
    throw new ValidationError("La fecha de pago no es válida");
  }
  return parsed.toISOString();
}

export function listarMovimientosCajaMock(filtros: FiltrosCaja = {}): CajaListResponse {
  const todos = getCobrosStore();

  const pagados = todos.filter((m) => m.estadoCaja === "PAGADO");
  const pendientes = todos.filter((m) => m.estadoCaja === "PENDIENTE");
  const cotizados = todos.filter((m) => m.estadoCaja === "COTIZADO");

  const enCaja = pagados.reduce((acc, m) => acc + m.valor, 0);
  const porCobrar = pendientes.reduce((acc, m) => acc + m.valor, 0);
  const soloCotizado = cotizados.reduce((acc, m) => acc + m.valor, 0);

  const resumen = {
    enCaja,
    enCajaCount: pagados.length,
    porCobrar,
    porCobrarCount: pendientes.length,
    soloCotizado,
    soloCotizadoCount: cotizados.length,
    totalProyectado: enCaja + porCobrar + soloCotizado,
    porMetodo: METODOS_PAGO.map((metodo) => {
      const delMetodo = pagados.filter((m) => m.metodo === metodo);
      return {
        metodo,
        total: delMetodo.reduce((acc, m) => acc + m.valor, 0),
        cantidad: delMetodo.length,
      };
    }),
  };

  const q = filtros.q?.trim().toLowerCase() ?? "";

  const filtrados = todos
    .filter((m) => {
      if (filtros.estadoCaja && filtros.estadoCaja !== "TODOS" && m.estadoCaja !== filtros.estadoCaja) {
        return false;
      }
      if (filtros.metodo && filtros.metodo !== "TODOS" && m.metodo !== filtros.metodo) {
        return false;
      }
      if (!q) return true;
      return (
        `#${m.ordenNumero}`.includes(q) ||
        String(m.ordenNumero).includes(q) ||
        m.clienteNombre.toLowerCase().includes(q) ||
        m.servicioNombre.toLowerCase().includes(q) ||
        (m.numeroFactura ?? "").toLowerCase().includes(q) ||
        (m.referencia ?? "").toLowerCase().includes(q)
      );
    })
    .sort((a, b) => {
      const diffEstado = PRIORIDAD_ESTADO[a.estadoCaja] - PRIORIDAD_ESTADO[b.estadoCaja];
      return diffEstado !== 0 ? diffEstado : b.ordenNumero - a.ordenNumero;
    });

  return {
    items: filtrados,
    total: filtrados.length,
    resumen,
  };
}

export function registrarPagoMock(id: string, dto: RegistrarPagoDto): MovimientoCajaDto {
  const store = getCobrosStore();
  const idx = store.findIndex((m) => m.id === id || m.cobroId === id);
  const actual = idx >= 0 ? store[idx] : undefined;
  if (!actual) {
    throw new NotFoundError("No encontramos el cobro indicado");
  }
  if (actual.estadoCaja === "COTIZADO") {
    throw new ValidationError("Solo puedes registrar pagos de servicios finalizados por cobrar");
  }
  if (actual.estadoCaja === "PAGADO") {
    throw new ConflictError("Este cobro ya fue registrado como pagado");
  }

  const actualizado: MovimientoCajaDto = {
    ...actual,
    estadoCaja: "PAGADO",
    metodo: dto.metodo,
    referencia: dto.referencia.trim() || null,
    numeroFactura: dto.numeroFactura.trim() || actual.numeroFactura,
    pagadoEn: parseFechaColombiaOpcional(dto.pagadoEn),
  };

  store[idx] = actualizado;
  return actualizado;
}

export function actualizarFacturaMock(id: string, dto: ActualizarFacturaDto): MovimientoCajaDto {
  const store = getCobrosStore();
  const idx = store.findIndex((m) => m.id === id || m.cobroId === id);
  const actual = idx >= 0 ? store[idx] : undefined;
  if (!actual) {
    throw new NotFoundError("No encontramos el cobro indicado");
  }
  if (actual.estadoCaja === "COTIZADO") {
    throw new ValidationError("Aún no existe un cobro emitido para asignar factura");
  }

  const actualizado: MovimientoCajaDto = {
    ...actual,
    numeroFactura: dto.numeroFactura.trim(),
  };

  store[idx] = actualizado;
  return actualizado;
}

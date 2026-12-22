import type {
  ConteoEstadoDominio,
  EstadoOrdenDashboard,
  ServicioDestacadoDominio,
} from "./dashboard-types";

export interface DashboardOrdenItem {
  id: string;
  numero: number;
  estado: EstadoOrdenDashboard;
  fechaProgramada: string | null;
  valorCotizado: number | null;
  descuentoValor: number;
  cliente: { id: string; nombre: string };
  sede: { municipio: string };
  servicio: { id: string; nombre: string };
  tecnico: { nombre: string } | null;
}

/** Agregados de órdenes; todo valor es neto (cotizado menos descuento). */
export interface DashboardOrdenes {
  /** Órdenes del rango pedido, por fecha ascendente. */
  agenda: DashboardOrdenItem[];
  porEstado: ConteoEstadoDominio[];
  clientesAtendidos: number;
  ticket: { suma: number; cantidad: number };
  porServicio: ServicioDestacadoDominio[];
  activasSinTecnico: number;
}

export interface DashboardCobros {
  cobrado: number;
  cobradoEnRango: number;
  porCobrar: number;
  porCobrarCantidad: number;
}

export interface DashboardRetencionResumen {
  porVencerTotal: number;
  vencidosCount: number;
  inconformesSinAtender: number;
}

export interface DashboardOrdenesQuery {
  obtenerEstadisticas(rango: { desde: Date; hasta: Date }): Promise<DashboardOrdenes>;
}

export interface DashboardCobrosQuery {
  obtenerTotales(rango: { desde: Date; hasta: Date }): Promise<DashboardCobros>;
}

export interface DashboardRetencionQuery {
  obtenerResumen(): Promise<DashboardRetencionResumen>;
}

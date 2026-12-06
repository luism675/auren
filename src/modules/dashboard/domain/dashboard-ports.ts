import type { EstadoOrdenDashboard } from "./dashboard-types";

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

export interface DashboardCobroItem {
  ordenId: string;
  ordenEstado: EstadoOrdenDashboard;
  estadoCaja: "COTIZADO" | "PENDIENTE" | "PARCIAL" | "PAGADO";
  valor: number;
  valorPagado: number;
  saldoPendiente: number;
  pagadoEn: string | null;
}

export interface DashboardRetencionResumen {
  porVencerTotal: number;
  vencidosCount: number;
  inconformesSinAtender: number;
}

export interface DashboardOrdenesQuery {
  listarTodas(): Promise<DashboardOrdenItem[]>;
}

export interface DashboardCobrosQuery {
  listarMovimientos(): Promise<DashboardCobroItem[]>;
}

export interface DashboardRetencionQuery {
  obtenerResumen(): Promise<DashboardRetencionResumen>;
}

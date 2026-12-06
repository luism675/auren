export type EstadoOrdenDashboard =
  | "POR_CONFIRMAR"
  | "CONFIRMADA"
  | "EN_EJECUCION"
  | "COMPLETADA"
  | "CANCELADA"
  | "REPROGRAMADA";

export interface OrdenDelDiaDominio {
  id: string;
  numero: number;
  hora: string;
  estado: EstadoOrdenDashboard;
  clienteNombre: string;
  servicioNombre: string;
  municipio: string;
  tecnicoNombre: string | null;
}

export interface ResumenDiaDominio {
  fecha: string;
  total: number;
  pendientes: number;
  enProceso: number;
  finalizadas: number;
  canceladas: number;
  valor: number;
  cobrado: number;
  agenda: OrdenDelDiaDominio[];
}

export interface ConteoEstadoDominio {
  estado: EstadoOrdenDashboard;
  cantidad: number;
  valor: number;
}

export interface ServicioDestacadoDominio {
  servicioId: string;
  nombre: string;
  ordenes: number;
  valor: number;
}

export interface ResumenTotalDominio {
  ordenes: number;
  finalizadas: number;
  canceladas: number;
  valorCotizado: number;
  cobrado: number;
  porCobrar: number;
  clientesAtendidos: number;
  ticketPromedio: number;
  tasaFinalizacion: number;
  porEstado: ConteoEstadoDominio[];
  porServicio: ServicioDestacadoDominio[];
}

export interface AlertaResumenDominio {
  id: string;
  tono: "info" | "warning" | "destructive";
  titulo: string;
  detalle: string;
  cantidad: number;
  monto: number | null;
  href: string;
  accion: string;
}

export interface ResumenDashboardDominio {
  hoy: ResumenDiaDominio;
  total: ResumenTotalDominio;
  alertas: AlertaResumenDominio[];
}

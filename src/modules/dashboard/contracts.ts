import type { EstadoOrden } from "@/modules/workorders/contracts";

export interface OrdenDelDia {
  id: string;
  numero: number;
  hora: string;
  estado: EstadoOrden;
  clienteNombre: string;
  servicioNombre: string;
  municipio: string;
  tecnicoNombre: string | null;
}

export interface ResumenDia {
  /** ISO de la fecha mostrada, anclada al mediodía de Bogotá. */
  fecha: string;
  total: number;
  pendientes: number;
  enProceso: number;
  finalizadas: number;
  canceladas: number;
  valor: number;
  cobrado: number;
  agenda: OrdenDelDia[];
}

export interface ConteoEstado {
  estado: EstadoOrden;
  cantidad: number;
  valor: number;
}

export interface ServicioDestacado {
  servicioId: string;
  nombre: string;
  ordenes: number;
  valor: number;
}

export interface ResumenTotal {
  ordenes: number;
  finalizadas: number;
  canceladas: number;
  valorCotizado: number;
  cobrado: number;
  porCobrar: number;
  clientesAtendidos: number;
  ticketPromedio: number;
  tasaFinalizacion: number;
  porEstado: ConteoEstado[];
  porServicio: ServicioDestacado[];
}

export interface AlertaResumen {
  id: string;
  tono: "info" | "warning" | "destructive";
  titulo: string;
  detalle: string;
  cantidad: number;
  monto: number | null;
  href: string;
  accion: string;
}

export interface ResumenVista {
  hoy: ResumenDia;
  total: ResumenTotal;
  alertas: AlertaResumen[];
}

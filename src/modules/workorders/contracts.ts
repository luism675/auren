import { z } from "zod";

export const ESTADOS_ORDEN = [
  "NUEVO",
  "PROGRAMADO",
  "EN_PROCESO",
  "FINALIZADO",
  "CANCELADO",
  "REPROGRAMADO",
] as const;

export type EstadoOrden = (typeof ESTADOS_ORDEN)[number];

export const crearOrdenSchema = z.object({
  clienteId: z.string().trim().min(1, "Selecciona un cliente"),
  sedeId: z.string().trim().min(1, "Selecciona una sede"),
  servicioId: z.string().trim().min(1, "Selecciona un servicio"),
  tecnicoId: z.string().trim(),
  fechaProgramada: z
    .string()
    .trim()
    .refine(
      (val) => val === "" || !Number.isNaN(new Date(val).getTime()),
      "Ingresa una fecha y hora válida",
    ),
  valorCotizado: z
    .number()
    .nonnegative("El valor cotizado no puede ser negativo")
    .nullable(),
  observaciones: z.string().trim(),
});

export type CrearOrdenInput = z.input<typeof crearOrdenSchema>;
export type CrearOrdenDto = z.output<typeof crearOrdenSchema>;

export interface OrdenListaDto {
  id: string;
  numero: number;
  estado: EstadoOrden;
  fechaProgramada: string | null;
  valorCotizado: number | null;
  observaciones: string | null;
  proximaVisita: string | null;
  createdAt: string;
  cliente: {
    id: string;
    nombre: string;
    telefono: string;
  };
  sede: {
    id: string;
    nombre: string | null;
    direccion: string;
    municipio: string;
    linkMaps: string | null;
  };
  servicio: {
    id: string;
    nombre: string;
    requiereCertificado: boolean;
  };
  tecnico: {
    id: string;
    nombre: string;
  } | null;
}

export interface OrdenesListResponse {
  items: OrdenListaDto[];
  total: number;
  resumen: {
    hoy: number;
    programadas: number;
    enProceso: number;
    valorCotizadoTotal: number;
  };
}

export interface FiltrosOrdenes {
  q?: string;
  estado?: EstadoOrden | "TODOS";
  tecnicoId?: string;
  soloHoy?: boolean;
}

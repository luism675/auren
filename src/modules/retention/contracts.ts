import { z } from "zod";

export const ESTADOS_REFERIDO = [
  "PENDIENTE",
  "CONTACTADO",
  "CONVERTIDO",
  "DESCARTADO",
] as const;

export type EstadoReferido = (typeof ESTADOS_REFERIDO)[number];

export interface ClientePorVencerDto {
  id: string;
  ordenId: string;
  ordenNumero: number;
  clienteId: string;
  clienteNombre: string;
  clienteTelefono: string;
  aceptaContacto: boolean;
  sedeDireccion: string;
  municipio: string;
  servicioNombre: string;
  ultimaVisita: string;
  proximaVisita: string;
  diasRestantes: number;
}

export interface ValoracionDto {
  id: string;
  ordenId: string;
  ordenNumero: number;
  clienteNombre: string;
  clienteTelefono: string;
  servicioNombre: string;
  tecnicoNombre: string | null;
  conforme: boolean;
  puntaje: number | null;
  comentario: string | null;
  atendidaEn: string | null;
  createdAt: string;
}

export interface ReferidoDto {
  id: string;
  referidorId: string;
  referidorNombre: string;
  referidorTelefono: string;
  referidorCodigo: string;
  nombre: string;
  telefono: string;
  estado: EstadoReferido;
  recompensaEntregada: boolean;
  notas: string | null;
  createdAt: string;
}

export interface RetencionResumenDto {
  porVencerTotal: number;
  vencidosCount: number;
  inconformesSinAtender: number;
  puntajePromedio: number | null;
  referidosActivos: number;
  referidosConvertidos: number;
}

export interface PorVencerResponse {
  items: ClientePorVencerDto[];
  total: number;
  resumen: RetencionResumenDto;
}

export interface ValoracionesResponse {
  items: ValoracionDto[];
  total: number;
  resumen: RetencionResumenDto;
}

export interface ReferidosResponse {
  items: ReferidoDto[];
  total: number;
  resumen: RetencionResumenDto;
}

export const actualizarReferidoSchema = z.object({
  estado: z.enum(ESTADOS_REFERIDO),
  recompensaEntregada: z.boolean(),
  notas: z.string().trim().max(2000, "Máximo 2000 caracteres"),
});

export type ActualizarReferidoInput = z.input<typeof actualizarReferidoSchema>;
export type ActualizarReferidoDto = z.output<typeof actualizarReferidoSchema>;

export interface FiltrosPorVencer {
  q?: string;
  ventana?: "TODOS" | "VENCIDOS" | "7_DIAS" | "30_DIAS";
}

export interface FiltrosValoraciones {
  q?: string;
  filtro?: "TODAS" | "SIN_ATENDER" | "INCONFORMES" | "ATENDIDAS";
}

export interface FiltrosReferidos {
  q?: string;
  estado?: EstadoReferido | "TODOS";
}

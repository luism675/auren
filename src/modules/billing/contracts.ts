import { z } from "zod";
import type { EstadoOrden } from "@/modules/workorders/contracts";

export const METODOS_PAGO = ["EFECTIVO", "TRANSFERENCIA", "TARJETA", "OTRO"] as const;
export type MetodoPago = (typeof METODOS_PAGO)[number];

export const ESTADOS_CAJA = ["PAGADO", "PARCIAL", "PENDIENTE", "COTIZADO"] as const;
export type EstadoCaja = (typeof ESTADOS_CAJA)[number];

export interface MovimientoCajaDto {
  id: string;
  cobroId: string | null;
  ordenId: string;
  ordenNumero: number;
  ordenEstado: EstadoOrden;
  estadoCaja: EstadoCaja;
  clienteNombre: string;
  clienteTelefono: string;
  servicioNombre: string;
  fechaServicio: string | null;
  valor: number;
  valorPagado: number;
  saldoPendiente: number;
  metodo: MetodoPago | null;
  referencia: string | null;
  numeroFactura: string | null;
  pagadoEn: string | null;
}

export interface DesgloseMetodoPagoDto {
  metodo: MetodoPago;
  total: number;
  cantidad: number;
}

export interface CajaResumenDto {
  enCaja: number;
  enCajaCount: number;
  parciales: number;
  porCobrar: number;
  porCobrarCount: number;
  soloCotizado: number;
  soloCotizadoCount: number;
  totalProyectado: number;
  porMetodo: DesgloseMetodoPagoDto[];
}

export interface CajaListResponse {
  items: MovimientoCajaDto[];
  total: number;
  resumen: CajaResumenDto;
}

export const registrarPagoSchema = z.object({
  monto: z.number().positive("El monto debe ser mayor a 0").optional(),
  metodo: z.enum(METODOS_PAGO),
  referencia: z.string().trim(),
  numeroFactura: z.string().trim(),
  pagadoEn: z
    .string()
    .trim()
    .refine(
      (val) => val === "" || !Number.isNaN(new Date(val).getTime()),
      "Ingresa una fecha y hora de pago válida",
    ),
});

export const actualizarFacturaSchema = z.object({
  numeroFactura: z
    .string()
    .trim()
    .min(1, "Ingresa el número de factura"),
});

export type RegistrarPagoInput = z.input<typeof registrarPagoSchema>;
export type RegistrarPagoDto = z.output<typeof registrarPagoSchema>;
export type ActualizarFacturaInput = z.input<typeof actualizarFacturaSchema>;
export type ActualizarFacturaDto = z.output<typeof actualizarFacturaSchema>;

export interface FiltrosCaja {
  q?: string;
  estadoCaja?: EstadoCaja | "TODOS";
  metodo?: MetodoPago | "TODOS";
}

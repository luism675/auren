import { z } from "zod";
import type { EstadoOrden } from "@/modules/workorders/contracts";
import type { ListaPaginada } from "@/shared/application/pagination";

export const METODOS_PAGO = ["EFECTIVO", "TRANSFERENCIA", "TARJETA", "OTRO"] as const;
export type MetodoPago = (typeof METODOS_PAGO)[number];

export const ESTADOS_CAJA = ["PAGADO", "PARCIAL", "PENDIENTE", "COTIZADO"] as const;
export type EstadoCaja = (typeof ESTADOS_CAJA)[number];

export interface AbonoCajaDto {
  id: string;
  monto: number;
  metodo: MetodoPago;
  referencia: string | null;
  pagadoEn: string;
}

export interface ComprobanteCajaDto {
  id: string;
  ruta: string;
  createdAt: string;
}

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
  facturaRuta: string | null;
  pagadoEn: string | null;
  abonos: AbonoCajaDto[];
  comprobantes: ComprobanteCajaDto[];
  esPagoMixto: boolean;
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

/** Página de movimientos; `resumen` es global y no depende de los filtros. */
export interface CajaListResponse extends ListaPaginada<MovimientoCajaDto> {
  resumen: CajaResumenDto;
}

export interface TotalesCobros {
  /** Suma de lo pagado en todos los movimientos. */
  cobrado: number;
  /** Suma de lo pagado en los movimientos cuya fecha de pago cae en el rango. */
  cobradoEnRango: number;
  /** Saldo de los movimientos PENDIENTE y PARCIAL. */
  porCobrar: number;
  porCobrarCantidad: number;
}

const DATA_URL_IMAGEN_RE = /^data:image\/(png|jpeg|jpg|webp);base64,[A-Za-z0-9+/=\s]+$/i;
const RUTA_LOCAL_FACTURA_RE = /^\/api\/uploads\/facturas\/[A-Za-z0-9._/-]+$/;

function esUrlHttpsValida(val: string): boolean {
  if (val.length > 500 || !val.startsWith("https://") || /\s/.test(val)) return false;
  try {
    const url = new URL(val);
    return url.protocol === "https:" && Boolean(url.hostname);
  } catch {
    return false;
  }
}

export function esImagenFacturaValida(val: string): boolean {
  const limpia = val.trim();
  if (!limpia) return false;
  if (DATA_URL_IMAGEN_RE.test(limpia)) return true;
  if (limpia.length > 500) return false;
  if (
    RUTA_LOCAL_FACTURA_RE.test(limpia) &&
    !limpia.includes("..") &&
    !limpia.endsWith("/")
  ) {
    return true;
  }
  return esUrlHttpsValida(limpia);
}

export const imagenFacturaSchema = z
  .string()
  .trim()
  .min(1, "La foto de la factura es requerida")
  .max(3_000_000, "La imagen excede el tamaño máximo permitido")
  .refine(
    esImagenFacturaValida,
    "Formato de imagen no válido (PNG, JPG, WebP, /api/uploads/facturas/... o https://...)",
  );

export const abonoLineaSchema = z.object({
  monto: z.number().positive("El monto debe ser mayor a 0"),
  metodo: z.enum(METODOS_PAGO),
  referencia: z.string().trim().max(80, "Máximo 80 caracteres").default(""),
});

export const registrarPagoSchema = z
  .object({
    monto: z.number().positive("El monto debe ser mayor a 0").optional(),
    metodo: z.enum(METODOS_PAGO).optional(),
    referencia: z.string().trim().max(80, "Máximo 80 caracteres").default(""),
    abonos: z.array(abonoLineaSchema).min(1, "Agrega al menos un pago").optional(),
    numeroFactura: z.string().trim().max(60, "Máximo 60 caracteres").default(""),
    facturaRuta: imagenFacturaSchema.optional(),
    pagadoEn: z
      .string()
      .trim()
      .refine(
        (val) => val === "" || !Number.isNaN(new Date(val).getTime()),
        "Ingresa una fecha y hora de pago válida",
      ),
  })
  .refine(
    (data) => Boolean((data.abonos && data.abonos.length > 0) || data.metodo),
    { message: "Selecciona al menos un método de pago", path: ["metodo"] },
  );

export const actualizarFacturaSchema = z.object({
  numeroFactura: z
    .string()
    .trim()
    .min(1, "Ingresa el número de factura")
    .max(60, "Máximo 60 caracteres"),
});

export const subirFacturaSchema = z
  .object({
    facturaRuta: imagenFacturaSchema.optional(),
    facturas: z.array(imagenFacturaSchema).min(1, "Selecciona al menos una imagen").max(10, "Máximo 10 imágenes por envío").optional(),
  })
  .refine(
    (data) => Boolean(data.facturaRuta || (data.facturas && data.facturas.length > 0)),
    { message: "Selecciona al menos una imagen", path: ["facturaRuta"] },
  );

export const TIPOS_IMAGEN_FACTURA = ["image/png", "image/jpeg", "image/webp"] as const;

export const prepararFacturasSchema = z.object({
  tipos: z
    .array(z.enum(TIPOS_IMAGEN_FACTURA))
    .min(1, "Selecciona al menos una imagen")
    .max(10, "Máximo 10 imágenes por envío"),
});

/** `null` cuando el almacenamiento no admite subida directa y las imágenes van en la petición. */
export interface SubidasFacturaDto {
  subidas: { ruta: string; url: string }[] | null;
}

export type PrepararFacturasDto = z.output<typeof prepararFacturasSchema>;
export type RegistrarPagoInput = z.input<typeof registrarPagoSchema>;
export type RegistrarPagoDto = z.output<typeof registrarPagoSchema>;
export type ActualizarFacturaInput = z.input<typeof actualizarFacturaSchema>;
export type ActualizarFacturaDto = z.output<typeof actualizarFacturaSchema>;
export type SubirFacturaInput = z.input<typeof subirFacturaSchema>;
export type SubirFacturaDto = z.output<typeof subirFacturaSchema>;

export interface FiltrosCaja {
  q?: string;
  estadoCaja?: EstadoCaja | "TODOS";
  metodo?: MetodoPago | "TODOS";
}

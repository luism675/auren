import { z } from "zod";
import type { Paginacion } from "@/shared/application/pagination";

export const ESTADOS_ORDEN = [
  "POR_CONFIRMAR",
  "CONFIRMADA",
  "EN_EJECUCION",
  "COMPLETADA",
  "REPROGRAMADA",
  "CANCELADA",
] as const;

export type EstadoOrden = (typeof ESTADOS_ORDEN)[number];

export const ESTADOS_INICIALES_ORDEN = ["POR_CONFIRMAR", "CONFIRMADA"] as const;
export type EstadoInicialOrden = (typeof ESTADOS_INICIALES_ORDEN)[number];

export const METODOS_PAGO_ORDEN = ["EFECTIVO", "TRANSFERENCIA", "TARJETA", "OTRO"] as const;
export type MetodoPagoOrden = (typeof METODOS_PAGO_ORDEN)[number];

export const ESTADOS_PAGO_ORDEN = ["PENDIENTE", "PARCIAL", "PAGADO"] as const;
export type EstadoPagoOrden = (typeof ESTADOS_PAGO_ORDEN)[number];

export const TIPOS_EVIDENCIA = ["ANTES", "DESPUES", "PAGO", "OTRA"] as const;
export type TipoEvidencia = (typeof TIPOS_EVIDENCIA)[number];

const IMAGEN_EVIDENCIA_RE = /^data:image\/(png|jpeg|jpg|webp);base64,[A-Za-z0-9+/=\s]+$/i;

const fechaOpcionalIso = z
  .string()
  .trim()
  .refine(
    (val) => val.length > 0 && !Number.isNaN(new Date(val).getTime()),
    "Ingresa una fecha y hora válida",
  );

const fechaOpcionalSchema = z
  .string()
  .trim()
  .refine(
    (val) => val === "" || !Number.isNaN(new Date(val).getTime()),
    "Ingresa una fecha y hora válida",
  );

const fechaRequeridaSchema = z.object({
  fechaProgramada: z
    .string()
    .trim()
    .min(1, "Ingresa fecha y hora programada")
    .refine((val) => !Number.isNaN(new Date(val).getTime()), "Ingresa una fecha y hora válida"),
});

function validarDescuentoYPago(
  data: {
    valorCotizado: number | null;
    descuentoValor: number;
    metodoPagoAcordado: MetodoPagoOrden | null;
    estadoPago: EstadoPagoOrden;
    valorPagado: number;
  },
  ctx: z.RefinementCtx,
) {
  if (data.descuentoValor > 0 && data.valorCotizado === null) {
    ctx.addIssue({
      code: "custom",
      path: ["descuentoValor"],
      message: "Ingresa un valor cotizado para aplicar un descuento",
    });
  }
  if (data.valorCotizado !== null && data.descuentoValor > data.valorCotizado) {
    ctx.addIssue({
      code: "custom",
      path: ["descuentoValor"],
      message: "El descuento no puede superar el valor cotizado",
    });
  }

  const totalFinal =
    data.valorCotizado !== null ? Math.max(0, data.valorCotizado - data.descuentoValor) : null;

  if (data.estadoPago !== "PENDIENTE") {
    if (totalFinal === null || totalFinal <= 0) {
      ctx.addIssue({
        code: "custom",
        path: ["valorCotizado"],
        message: "Ingresa un valor cotizado mayor a 0 para registrar el pago",
      });
    }
    if (!data.metodoPagoAcordado) {
      ctx.addIssue({
        code: "custom",
        path: ["metodoPagoAcordado"],
        message: "Selecciona el método de pago",
      });
    }
  }

  if (data.estadoPago === "PARCIAL" && totalFinal !== null && totalFinal > 0) {
    if (data.valorPagado <= 0 || data.valorPagado >= totalFinal) {
      ctx.addIssue({
        code: "custom",
        path: ["valorPagado"],
        message: "El abono debe ser mayor a 0 y menor al total final",
      });
    }
  }
}

const camposPagoYProgramacion = {
  tecnicoId: z.string().trim(),
  fechaProgramada: fechaOpcionalSchema,
  valorCotizado: z
    .number()
    .nonnegative("El valor cotizado no puede ser negativo")
    .nullable(),
  descuentoValor: z.number().nonnegative("El descuento no puede ser negativo"),
  cuponCodigo: z.string().trim().max(40, "Máximo 40 caracteres"),
  metodoPagoAcordado: z.enum(METODOS_PAGO_ORDEN).nullable(),
  estadoPago: z.enum(ESTADOS_PAGO_ORDEN),
  valorPagado: z.number().nonnegative("El valor pagado no puede ser negativo"),
  observaciones: z.string().trim().max(2000, "Máximo 2000 caracteres"),
};

export const crearOrdenSchema = z
  .object({
    clienteId: z.string().trim().min(1, "Selecciona un cliente"),
    sedeId: z.string().trim().min(1, "Selecciona una sede"),
    servicioId: z.string().trim().min(1, "Selecciona un servicio"),
    estadoInicial: z.enum(ESTADOS_INICIALES_ORDEN),
    ...camposPagoYProgramacion,
    ordenOrigenId: z.string().trim().nullable().optional(),
  })
  .superRefine((data, ctx) => {
    if (data.estadoInicial === "CONFIRMADA" && !data.fechaProgramada.trim()) {
      ctx.addIssue({
        code: "custom",
        path: ["fechaProgramada"],
        message: "Ingresa fecha y hora para confirmar la cita",
      });
    }
    validarDescuentoYPago(data, ctx);
  });

export const actualizarOrdenSchema = z
  .object(camposPagoYProgramacion)
  .superRefine(validarDescuentoYPago);

export const programarOrdenSchema = fechaRequeridaSchema;
export const reprogramarOrdenSchema = fechaRequeridaSchema;

export const ubicacionCampoSchema = z
  .object({
    lat: z.number().min(-90).max(90),
    lng: z.number().min(-180).max(180),
    precisionM: z.number().int().min(0).max(100000).nullable().optional(),
  })
  .optional();

export const iniciarOrdenSchema = z.object({
  ocurridoEn: fechaOpcionalIso.optional(),
  ubicacion: ubicacionCampoSchema,
});

export const finalizarOrdenSchema = z.object({
  observacionFinal: z.string().trim().max(2000, "Máximo 2000 caracteres").optional(),
  notaPago: z.string().trim().max(1000, "Máximo 1000 caracteres").optional(),
  ocurridoEn: fechaOpcionalIso.optional(),
  ubicacion: ubicacionCampoSchema,
});

export const subirEvidenciaSchema = z.object({
  tipo: z.enum(TIPOS_EVIDENCIA).default("OTRA"),
  imagenDataUrl: z
    .string()
    .trim()
    .max(3_000_000, "La imagen excede el tamaño máximo permitido")
    .regex(IMAGEN_EVIDENCIA_RE, "Formato de imagen no válido (PNG, JPG o WebP en base64)"),
  clientId: z.string().uuid("Identificador de evidencia inválido").optional(),
});

export type CrearOrdenInput = z.input<typeof crearOrdenSchema>;
export type CrearOrdenDto = z.output<typeof crearOrdenSchema>;
export type ActualizarOrdenInput = z.input<typeof actualizarOrdenSchema>;
export type ActualizarOrdenDto = z.output<typeof actualizarOrdenSchema>;
export type ProgramarOrdenInput = z.input<typeof programarOrdenSchema>;
export type ProgramarOrdenDto = z.output<typeof programarOrdenSchema>;
export type ReprogramarOrdenInput = z.input<typeof reprogramarOrdenSchema>;
export type ReprogramarOrdenDto = z.output<typeof reprogramarOrdenSchema>;
export type IniciarOrdenInput = z.input<typeof iniciarOrdenSchema>;
export type IniciarOrdenDto = z.output<typeof iniciarOrdenSchema>;
export type FinalizarOrdenInput = z.input<typeof finalizarOrdenSchema>;
export type FinalizarOrdenDto = z.output<typeof finalizarOrdenSchema>;
export type SubirEvidenciaInput = z.input<typeof subirEvidenciaSchema>;
export type SubirEvidenciaDto = z.output<typeof subirEvidenciaSchema>;

export interface EvidenciaDto {
  id: string;
  ordenId: string;
  tipo: TipoEvidencia;
  ruta: string;
  subidaPorNombre: string | null;
  createdAt: string;
}

export interface OrdenListaDto {
  id: string;
  numero: number;
  estado: EstadoOrden;
  fechaProgramada: string | null;
  inicioReal?: string | null;
  finReal?: string | null;
  inicioLat?: number | null;
  inicioLng?: number | null;
  inicioPrecisionM?: number | null;
  finLat?: number | null;
  finLng?: number | null;
  finPrecisionM?: number | null;
  valorCotizado: number | null;
  descuentoValor: number;
  totalFinal: number | null;
  cuponCodigo: string | null;
  metodoPagoAcordado: MetodoPagoOrden | null;
  estadoPago: EstadoPagoOrden;
  valorPagado: number;
  saldoPendiente: number | null;
  observaciones: string | null;
  observacionFinal?: string | null;
  notaPago?: string | null;
  proximaVisita: string | null;
  ordenOrigenId?: string | null;
  /** La pidió el cliente desde el portal. */
  solicitadaPorCliente: boolean;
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
    porConfirmar: number;
    solicitudesClientes: number;
    confirmadas: number;
    enEjecucion: number;
    valorCotizadoTotal: number;
  };
}

/** Página de órdenes; `total` cuenta lo filtrado y `resumen` todo lo visible para el actor. */
export interface OrdenesPaginadasResponse extends OrdenesListResponse, Paginacion {}

/** Órdenes programadas dentro de un rango, sin paginar. */
export interface OrdenesCalendarioResponse {
  items: OrdenListaDto[];
  total: number;
  /** Órdenes con los mismos filtros que aún no tienen fecha. */
  sinProgramar: number;
}

/** Amplitud máxima del rango que acepta el calendario. */
export const DIAS_MAXIMOS_CALENDARIO = 45;

/** Estadísticas de órdenes para el panel de inicio; todo valor es neto (cotizado menos descuento). */
export interface EstadisticasOrdenes {
  /** Órdenes programadas dentro del rango pedido, por fecha ascendente. */
  agenda: OrdenListaDto[];
  /** Un elemento por cada estado, aunque no tenga órdenes. */
  porEstado: { estado: EstadoOrden; cantidad: number; valor: number }[];
  clientesAtendidos: number;
  ticket: { suma: number; cantidad: number };
  porServicio: { servicioId: string; nombre: string; ordenes: number; valor: number }[];
  activasSinTecnico: number;
}

export interface FiltrosOrdenes {
  q?: string;
  estado?: EstadoOrden | "TODOS";
  tecnicoId?: string;
  soloHoy?: boolean;
  solicitadasPorCliente?: boolean;
}

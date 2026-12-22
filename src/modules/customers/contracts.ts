import { z } from "zod";
import type { ListaPaginada, Paginacion } from "@/shared/application/pagination";

export const TIPOS_CLIENTE = ["PERSONA", "EMPRESA"] as const;
export type TipoCliente = (typeof TIPOS_CLIENTE)[number];

export const TIPOS_LUGAR = [
  "Casa",
  "Apartamento",
  "Restaurante",
  "Local comercial",
  "Bodega",
  "Oficina",
  "Otro",
] as const;

export const crearSedeSchema = z.object({
  nombre: z.string().trim().max(100, "Máximo 100 caracteres"),
  direccion: z
    .string()
    .trim()
    .min(5, "Ingresa la dirección completa (mínimo 5 caracteres)")
    .max(220, "Máximo 220 caracteres"),
  barrio: z.string().trim().max(100, "Máximo 100 caracteres"),
  municipio: z
    .string()
    .trim()
    .min(2, "Selecciona un municipio o ciudad")
    .max(100, "Máximo 100 caracteres"),
  linkMaps: z
    .string()
    .trim()
    .max(500, "Máximo 500 caracteres")
    .refine(
      (val) => val === "" || /^https?:\/\/.+/i.test(val),
      "Ingresa una URL válida que empiece por http:// o https://",
    ),
  tipoLugar: z.string().trim().max(100, "Máximo 100 caracteres"),
  areaM2: z
    .number()
    .int("Ingresa un número entero de m²")
    .min(1, "El área debe ser mayor a 0")
    .nullable()
    .optional()
    .default(null),
  contactoNombre: z.string().trim().max(100, "Máximo 100 caracteres"),
  contactoTelefono: z
    .string()
    .trim()
    .max(20, "Máximo 20 caracteres")
    .refine(
      (val) => val === "" || val.replace(/\D/g, "").length >= 7,
      "El teléfono de contacto debe tener al menos 7 dígitos",
    ),
  notas: z.string().trim().max(2000, "Máximo 2000 caracteres"),
});

export const crearClienteSchema = z.object({
  tipo: z.enum(TIPOS_CLIENTE),
  nombre: z
    .string()
    .trim()
    .min(2, "Ingresa el nombre (mínimo 2 caracteres)")
    .max(120, "Máximo 120 caracteres"),
  apellido: z.string().trim().max(100, "Máximo 100 caracteres"),
  razonSocial: z.string().trim().max(160, "Máximo 160 caracteres"),
  documento: z.string().trim().max(30, "Máximo 30 caracteres"),
  telefono: z
    .string()
    .trim()
    .max(20, "Máximo 20 caracteres")
    .refine(
      (val) => val.replace(/\D/g, "").length >= 7,
      "Ingresa un teléfono válido de al menos 7 dígitos",
    ),
  correo: z
    .string()
    .trim()
    .max(254, "El correo no puede superar 254 caracteres")
    .refine(
      (val) => val === "" || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val),
      "Ingresa un correo electrónico válido",
    ),
  aceptaContacto: z.boolean(),
  notas: z.string().trim().max(2000, "Máximo 2000 caracteres"),
  sedeInicial: crearSedeSchema,
});

export const actualizarSedeSchema = crearSedeSchema.extend({
  id: z.string().trim().min(1).optional(),
  activa: z.boolean(),
});

export const actualizarClienteSchema = crearClienteSchema
  .omit({ sedeInicial: true })
  .extend({
    sedes: z.array(actualizarSedeSchema).min(1, "El cliente debe tener al menos una sede"),
  })
  .refine((v) => v.sedes.some((s) => s.activa), {
    message: "Debe quedar al menos una sede activa",
    path: ["sedes"],
  });

export type ActualizarSedeInput = z.input<typeof actualizarSedeSchema>;
export type ActualizarClienteInput = z.input<typeof actualizarClienteSchema>;
export type ActualizarClienteDto = z.output<typeof actualizarClienteSchema>;

export type CrearSedeInput = z.input<typeof crearSedeSchema>;
export type CrearClienteInput = z.input<typeof crearClienteSchema>;
export type CrearClienteDto = z.output<typeof crearClienteSchema>;

export interface SedeDto {
  id: string;
  nombre: string | null;
  direccion: string;
  barrio: string | null;
  municipio: string;
  linkMaps: string | null;
  tipoLugar: string | null;
  areaM2: number | null;
  contactoNombre: string | null;
  contactoTelefono: string | null;
  notas: string | null;
  activa: boolean;
}

export interface ClienteResumenDto {
  id: string;
  tipo: TipoCliente;
  nombre: string;
  apellido: string | null;
  razonSocial: string | null;
  documento: string | null;
  telefono: string;
  correo: string | null;
  codigoReferido: string;
  aceptaContacto: boolean;
  consentimientoEn: string | null;
  notas: string | null;
  createdAt: string;
  sedes: SedeDto[];
}

export interface UbicacionMunicipioConteo {
  nombre: string;
  clientes: number;
}

export interface UbicacionBarrioConteo {
  nombre: string;
  municipio: string;
  clientes: number;
}

/** Página del directorio; `total` cuenta lo filtrado y `resumen` es de todos los clientes. */
export interface ClientesListResponse extends ListaPaginada<ClienteResumenDto> {
  resumen: {
    total: number;
    personas: number;
    empresas: number;
    conConsentimiento: number;
  };
}

/** Municipios y barrios con clientes, de mayor a menor cantidad. */
export interface UbicacionesClientesDto {
  municipios: UbicacionMunicipioConteo[];
  barrios: UbicacionBarrioConteo[];
}

export interface TelefonoDuplicadoDto {
  duplicado: boolean;
}

export interface FiltrosClientes {
  q?: string;
  tipo?: TipoCliente | "TODOS";
  consentimiento?: "TODOS" | "SI";
  municipio?: string;
  barrio?: string;
}

export type ConsultaClientes = FiltrosClientes & Partial<Paginacion>;

import { z } from "zod";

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
  nombre: z.string().trim(),
  direccion: z.string().trim().min(5, "Ingresa la dirección completa (mínimo 5 caracteres)"),
  barrio: z.string().trim(),
  municipio: z.string().trim().min(2, "Ingresa el municipio o ciudad"),
  linkMaps: z
    .string()
    .trim()
    .refine(
      (val) => val === "" || /^https?:\/\/.+/i.test(val),
      "Ingresa una URL válida que empiece por http:// o https://",
    ),
  tipoLugar: z.string().trim(),
  contactoNombre: z.string().trim(),
  contactoTelefono: z
    .string()
    .trim()
    .refine(
      (val) => val === "" || val.replace(/\D/g, "").length >= 7,
      "El teléfono de contacto debe tener al menos 7 dígitos",
    ),
  notas: z.string().trim(),
});

export const crearClienteSchema = z.object({
  tipo: z.enum(TIPOS_CLIENTE),
  nombre: z.string().trim().min(2, "Ingresa el nombre (mínimo 2 caracteres)"),
  apellido: z.string().trim(),
  razonSocial: z.string().trim(),
  documento: z.string().trim(),
  telefono: z
    .string()
    .trim()
    .refine(
      (val) => val.replace(/\D/g, "").length >= 7,
      "Ingresa un teléfono válido de al menos 7 dígitos",
    ),
  correo: z
    .string()
    .trim()
    .refine(
      (val) => val === "" || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val),
      "Ingresa un correo electrónico válido",
    ),
  aceptaContacto: z.boolean(),
  notas: z.string().trim(),
  sedeInicial: crearSedeSchema,
});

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

export interface ClientesListResponse {
  items: ClienteResumenDto[];
  total: number;
  resumen: {
    total: number;
    personas: number;
    empresas: number;
    conConsentimiento: number;
  };
}

export interface FiltrosClientes {
  q?: string;
  tipo?: TipoCliente | "TODOS";
  consentimiento?: "TODOS" | "SI";
}

// Contratos del slice: schemas zod y tipos. Sin dependencias de servidor, los puede importar la UI.
import { z } from "zod";

export const crearServicioSchema = z.object({
  nombre: z.string().trim().min(3, "El nombre debe tener al menos 3 caracteres"),
  descripcion: z.string().trim().nullable().default(null),
  precioBase: z.number().nonnegative("El precio no puede ser negativo").nullable().default(null),
  frecuenciaRefuerzoDias: z.number().int().positive().nullable().default(null),
  requiereCertificado: z.boolean().default(true),
});

/** Lo que envía el formulario (antes de aplicar defaults). */
export type CrearServicioInput = z.input<typeof crearServicioSchema>;
/** Lo que recibe el caso de uso (ya validado). */
export type CrearServicioDto = z.output<typeof crearServicioSchema>;

export interface ServicioDto {
  id: string;
  nombre: string;
  descripcion: string | null;
  precioBase: number | null;
  frecuenciaRefuerzoDias: number | null;
  requiereCertificado: boolean;
  activo: boolean;
}

export const servicioFormSchema = z.object({
  nombre: z.string().trim().min(3, "El nombre debe tener al menos 3 caracteres"),
  descripcion: z.string().trim(),
  precioBase: z.number().nonnegative("El precio no puede ser negativo").nullable(),
  frecuenciaRefuerzoDias: z
    .number()
    .int("Ingresa un número entero de días")
    .positive("Los días de refuerzo deben ser mayores a 0")
    .nullable(),
  requiereCertificado: z.boolean(),
});

export const actualizarServicioSchema = servicioFormSchema
  .extend({
    activo: z.boolean(),
  })
  .partial();

export type ServicioFormInput = z.input<typeof servicioFormSchema>;
export type ServicioFormDto = z.output<typeof servicioFormSchema>;
export type ActualizarServicioInput = z.input<typeof actualizarServicioSchema>;
export type ActualizarServicioDto = z.output<typeof actualizarServicioSchema>;

export interface FiltrosServicios {
  q?: string;
  estado?: "TODOS" | "ACTIVOS" | "INACTIVOS";
  soloCertificado?: boolean;
}

// Contratos del slice: schemas zod y tipos. Sin dependencias de servidor, los puede importar la UI.
import { z } from "zod";

const precioM2Schema = z
  .number()
  .nonnegative("El precio por m² no puede ser negativo")
  .nullable();

function validarRangoPrecioM2(
  data: { precioMinM2?: number | null; precioMaxM2?: number | null },
  ctx: z.RefinementCtx,
): void {
  if (
    data.precioMinM2 !== undefined &&
    data.precioMinM2 !== null &&
    data.precioMaxM2 !== undefined &&
    data.precioMaxM2 !== null &&
    data.precioMaxM2 < data.precioMinM2
  ) {
    ctx.addIssue({
      code: "custom",
      path: ["precioMaxM2"],
      message: "El valor máximo por m² debe ser mayor o igual al mínimo",
    });
  }
}

export const crearServicioSchema = z
  .object({
    nombre: z.string().trim().min(3, "El nombre debe tener al menos 3 caracteres"),
    descripcion: z.string().trim().nullable().default(null),
    precioMinM2: precioM2Schema.default(null),
    precioMaxM2: precioM2Schema.default(null),
    frecuenciaRefuerzoDias: z.number().int().positive().nullable().default(null),
    requiereCertificado: z.boolean().default(true),
  })
  .superRefine(validarRangoPrecioM2);

/** Lo que envía el formulario (antes de aplicar defaults). */
export type CrearServicioInput = z.input<typeof crearServicioSchema>;
/** Lo que recibe el caso de uso (ya validado). */
export type CrearServicioDto = z.output<typeof crearServicioSchema>;

export interface ServicioDto {
  id: string;
  nombre: string;
  descripcion: string | null;
  precioMinM2: number | null;
  precioMaxM2: number | null;
  frecuenciaRefuerzoDias: number | null;
  requiereCertificado: boolean;
  activo: boolean;
}

const servicioFormBaseSchema = z.object({
  nombre: z.string().trim().min(3, "El nombre debe tener al menos 3 caracteres"),
  descripcion: z.string().trim(),
  precioMinM2: precioM2Schema,
  precioMaxM2: precioM2Schema,
  frecuenciaRefuerzoDias: z
    .number()
    .int("Ingresa un número entero de días")
    .positive("Los días de refuerzo deben ser mayores a 0")
    .nullable(),
  requiereCertificado: z.boolean(),
});

export const servicioFormSchema = servicioFormBaseSchema.superRefine(validarRangoPrecioM2);

export const actualizarServicioSchema = servicioFormBaseSchema
  .extend({
    activo: z.boolean(),
  })
  .partial()
  .superRefine(validarRangoPrecioM2);

export type ServicioFormInput = z.input<typeof servicioFormSchema>;
export type ServicioFormDto = z.output<typeof servicioFormSchema>;
export type ActualizarServicioInput = z.input<typeof actualizarServicioSchema>;
export type ActualizarServicioDto = z.output<typeof actualizarServicioSchema>;

export interface FiltrosServicios {
  q?: string;
  estado?: "TODOS" | "ACTIVOS" | "INACTIVOS";
  soloCertificado?: boolean;
}

import { z } from "zod";

export interface ConfiguracionEmpresaDto {
  id: number;
  nombre: string;
  nit: string | null;
  telefono: string | null;
  correo: string | null;
  direccion: string | null;
  logoRuta: string | null;
  colorPrimario: string;
  diasVigenciaPortal: number;
  politicaDatosUrl: string | null;
  correoHabeasData: string | null;
  avisoTratamientoDatos: string | null;
  updatedAt: string;
}

export const COLORES_PRESET: ReadonlyArray<{ hex: string; nombre: string }> = [
  { hex: "#0F3D2E", nombre: "Bosque Auren" },
  { hex: "#0F766E", nombre: "Verde Clínico" },
  { hex: "#1E3A5F", nombre: "Azul Sanitario" },
  { hex: "#365314", nombre: "Oliva Técnico" },
  { hex: "#1F2937", nombre: "Grafito Sobrio" },
];

export const actualizarConfiguracionSchema = z.object({
  nombre: z
    .string()
    .trim()
    .min(2, "Ingresa el nombre de la empresa (mínimo 2 caracteres)")
    .max(160, "Máximo 160 caracteres"),
  nit: z.string().trim().max(30, "Máximo 30 caracteres"),
  telefono: z
    .string()
    .trim()
    .max(20, "Máximo 20 caracteres")
    .refine(
      (val) => val === "" || val.replace(/\D/g, "").length >= 7,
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
  direccion: z.string().trim().max(220, "Máximo 220 caracteres"),
  colorPrimario: z
    .string()
    .trim()
    .regex(/^#[0-9A-Fa-f]{6}$/, "Usa un color hexadecimal válido, ej. #0F3D2E"),
  diasVigenciaPortal: z
    .number()
    .int("Ingresa un número entero de días")
    .min(1, "La vigencia mínima es de 1 día")
    .max(365, "La vigencia máxima es de 365 días"),
  politicaDatosUrl: z
    .string()
    .trim()
    .max(500, "Máximo 500 caracteres")
    .refine(
      (val) => val === "" || /^https?:\/\/.+/i.test(val),
      "Ingresa una URL válida que empiece por http:// o https://",
    ),
  correoHabeasData: z
    .string()
    .trim()
    .max(254, "El correo no puede superar 254 caracteres")
    .refine(
      (val) => val === "" || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val),
      "Ingresa un correo electrónico válido",
    ),
  avisoTratamientoDatos: z.string().trim().max(2500, "Máximo 2500 caracteres"),
});

export const subirLogoSchema = z.object({
  dataUrl: z
    .string()
    .refine(
      (val) => val === "" || /^data:image\/(png|jpeg|jpg|webp|svg\+xml);base64,/i.test(val),
      "Formato de imagen no válido (PNG, JPG, WebP o SVG)",
    ),
});

export type ActualizarConfiguracionInput = z.input<typeof actualizarConfiguracionSchema>;
export type ActualizarConfiguracionDto = z.output<typeof actualizarConfiguracionSchema>;
export type SubirLogoInput = z.input<typeof subirLogoSchema>;

import { z } from "zod";
import { ROLES, type Rol } from "@/shared/application/actor";

export { ROLES, type Rol };

export interface TecnicoResumenDto {
  id: string;
  nombre: string;
  apellido: string;
  telefono: string | null;
}

export interface UsuarioDto extends TecnicoResumenDto {
  email: string;
  rol: Rol;
  activo: boolean;
  createdAt: string;
}

export const crearUsuarioSchema = z.object({
  nombre: z.string().trim().min(2, "Ingresa el nombre (mínimo 2 caracteres)"),
  apellido: z.string().trim().min(2, "Ingresa el apellido (mínimo 2 caracteres)"),
  email: z
    .string()
    .trim()
    .toLowerCase()
    .refine(
      (val) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val),
      "Ingresa un correo electrónico válido",
    ),
  telefono: z
    .string()
    .trim()
    .refine(
      (val) => val === "" || val.replace(/\D/g, "").length >= 7,
      "Ingresa un teléfono válido de al menos 7 dígitos",
    ),
  rol: z.enum(ROLES),
  password: z.string().min(8, "La contraseña debe tener al menos 8 caracteres"),
});

export const actualizarUsuarioSchema = z.object({
  nombre: z.string().trim().min(2, "Ingresa el nombre (mínimo 2 caracteres)"),
  apellido: z.string().trim().min(2, "Ingresa el apellido (mínimo 2 caracteres)"),
  email: z
    .string()
    .trim()
    .toLowerCase()
    .refine(
      (val) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val),
      "Ingresa un correo electrónico válido",
    ),
  telefono: z
    .string()
    .trim()
    .refine(
      (val) => val === "" || val.replace(/\D/g, "").length >= 7,
      "Ingresa un teléfono válido de al menos 7 dígitos",
    ),
  rol: z.enum(ROLES),
  activo: z.boolean(),
  password: z
    .string()
    .refine(
      (val) => val === "" || val.length >= 8,
      "Si cambias la contraseña, debe tener al menos 8 caracteres",
    ),
});

export type CrearUsuarioInput = z.input<typeof crearUsuarioSchema>;
export type CrearUsuarioDto = z.output<typeof crearUsuarioSchema>;
export type ActualizarUsuarioInput = z.input<typeof actualizarUsuarioSchema>;
export type ActualizarUsuarioDto = z.output<typeof actualizarUsuarioSchema>;

export interface FiltrosUsuarios {
  q?: string;
  rol?: Rol | "TODOS";
  estado?: "TODOS" | "ACTIVOS" | "INACTIVOS";
}

export const loginSchema = z.object({
  email: z
    .string()
    .trim()
    .toLowerCase()
    .refine(
      (val) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val),
      "Ingresa un correo electrónico válido",
    ),
  password: z.string().min(6, "Ingresa tu contraseña (mínimo 6 caracteres)"),
});

export const registroSchema = z
  .object({
    nombre: z.string().trim().min(2, "Ingresa tu nombre (mínimo 2 caracteres)"),
    apellido: z.string().trim().min(2, "Ingresa tu apellido (mínimo 2 caracteres)"),
    email: z
      .string()
      .trim()
      .toLowerCase()
      .refine(
        (val) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val),
        "Ingresa un correo electrónico válido",
      ),
    telefono: z
      .string()
      .trim()
      .refine(
        (val) => val === "" || val.replace(/\D/g, "").length >= 7,
        "Ingresa un teléfono válido de al menos 7 dígitos",
      ),
    password: z.string().min(8, "La contraseña debe tener al menos 8 caracteres"),
    confirmarPassword: z.string().min(8, "Confirma tu contraseña"),
  })
  .superRefine((data, ctx) => {
    if (data.password !== data.confirmarPassword) {
      ctx.addIssue({
        code: "custom",
        path: ["confirmarPassword"],
        message: "Las contraseñas no coinciden",
      });
    }
  });

export type LoginInput = z.input<typeof loginSchema>;
export type RegistroInput = z.input<typeof registroSchema>;

export interface AuthSessionResponse {
  usuario: UsuarioDto;
  mensaje: string;
}

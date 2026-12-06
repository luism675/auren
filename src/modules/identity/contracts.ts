import { z } from "zod";
import { ROLES, type Rol } from "@/shared/application/actor";

export { ROLES, type Rol };

export interface TecnicoResumenDto {
  id: string;
  nombre: string;
  apellido: string;
  telefono: string | null;
}

export interface AvatarFavoritoIconoDto {
  styleId: string;
  variacion: string;
}

export interface AvatarFavoritosDto {
  iconos: AvatarFavoritoIconoDto[];
  lotes: number[];
}

export interface UsuarioDto extends TecnicoResumenDto {
  email: string;
  rol: Rol;
  activo: boolean;
  avatar?: string | null;
  avatarFavoritos?: AvatarFavoritosDto | null;
  createdAt: string;
}

export const crearUsuarioSchema = z.object({
  nombre: z
    .string()
    .trim()
    .min(2, "Ingresa el nombre (mínimo 2 caracteres)")
    .max(80, "Máximo 80 caracteres"),
  apellido: z
    .string()
    .trim()
    .min(2, "Ingresa el apellido (mínimo 2 caracteres)")
    .max(80, "Máximo 80 caracteres"),
  email: z
    .string()
    .trim()
    .toLowerCase()
    .max(254, "El correo es demasiado largo (máximo 254 caracteres)")
    .refine(
      (val) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val),
      "Ingresa un correo electrónico válido",
    ),
  telefono: z
    .string()
    .trim()
    .max(20, "Máximo 20 caracteres")
    .refine(
      (val) => val === "" || val.replace(/\D/g, "").length >= 7,
      "Ingresa un teléfono válido de al menos 7 dígitos",
    ),
  rol: z.enum(ROLES),
  password: z
    .string()
    .min(8, "La contraseña debe tener al menos 8 caracteres")
    .max(128, "Máximo 128 caracteres"),
});

export const actualizarUsuarioSchema = z.object({
  nombre: z
    .string()
    .trim()
    .min(2, "Ingresa el nombre (mínimo 2 caracteres)")
    .max(80, "Máximo 80 caracteres"),
  apellido: z
    .string()
    .trim()
    .min(2, "Ingresa el apellido (mínimo 2 caracteres)")
    .max(80, "Máximo 80 caracteres"),
  email: z
    .string()
    .trim()
    .toLowerCase()
    .max(254, "El correo es demasiado largo (máximo 254 caracteres)")
    .refine(
      (val) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val),
      "Ingresa un correo electrónico válido",
    ),
  telefono: z
    .string()
    .trim()
    .max(20, "Máximo 20 caracteres")
    .refine(
      (val) => val === "" || val.replace(/\D/g, "").length >= 7,
      "Ingresa un teléfono válido de al menos 7 dígitos",
    ),
  rol: z.enum(ROLES),
  activo: z.boolean(),
  password: z
    .string()
    .max(128, "Máximo 128 caracteres")
    .refine(
      (val) => val === "" || val.length >= 8,
      "Si cambias la contraseña, debe tener al menos 8 caracteres",
    ),
});

export type CrearUsuarioInput = z.input<typeof crearUsuarioSchema>;
export type CrearUsuarioDto = z.output<typeof crearUsuarioSchema>;
export type ActualizarUsuarioInput = z.input<typeof actualizarUsuarioSchema>;
export type ActualizarUsuarioDto = z.output<typeof actualizarUsuarioSchema>;

export const actualizarMiPerfilSchema = z.object({
  nombre: z
    .string()
    .trim()
    .min(2, "Ingresa el nombre (mínimo 2 caracteres)")
    .max(80, "Máximo 80 caracteres"),
  apellido: z
    .string()
    .trim()
    .min(2, "Ingresa el apellido (mínimo 2 caracteres)")
    .max(80, "Máximo 80 caracteres"),
  email: z
    .string()
    .trim()
    .toLowerCase()
    .max(254, "El correo es demasiado largo (máximo 254 caracteres)")
    .refine(
      (val) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val),
      "Ingresa un correo electrónico válido",
    ),
  telefono: z
    .string()
    .trim()
    .max(20, "Máximo 20 caracteres")
    .refine(
      (val) => val === "" || val.replace(/\D/g, "").length >= 7,
      "Ingresa un teléfono válido de al menos 7 dígitos",
    ),
  avatar: z.string().trim().max(120).nullable().optional(),
  avatarFavoritos: z
    .object({
      iconos: z.array(
        z.object({
          styleId: z.string().trim().min(1).max(60),
          variacion: z.string().trim().min(1).max(120),
        }),
      ),
      lotes: z.array(z.number().int().min(0)),
    })
    .nullable()
    .optional(),
});

export type ActualizarMiPerfilInput = z.input<typeof actualizarMiPerfilSchema>;
export type ActualizarMiPerfilDto = z.output<typeof actualizarMiPerfilSchema>;

export const cambiarMiPasswordSchema = z
  .object({
    passwordActual: z
      .string()
      .min(8, "Ingresa tu contraseña actual (mínimo 8 caracteres)")
      .max(128, "Máximo 128 caracteres"),
    passwordNueva: z
      .string()
      .min(8, "La nueva contraseña debe tener al menos 8 caracteres")
      .max(128, "Máximo 128 caracteres"),
    confirmarPassword: z
      .string()
      .min(8, "Confirma tu nueva contraseña")
      .max(128, "Máximo 128 caracteres"),
  })
  .superRefine((data, ctx) => {
    if (data.passwordNueva !== data.confirmarPassword) {
      ctx.addIssue({
        code: "custom",
        path: ["confirmarPassword"],
        message: "Las contraseñas no coinciden",
      });
    }
  });

export type CambiarMiPasswordInput = z.input<typeof cambiarMiPasswordSchema>;
export type CambiarMiPasswordDto = z.output<typeof cambiarMiPasswordSchema>;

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
    .max(254, "El correo es demasiado largo (máximo 254 caracteres)")
    .refine(
      (val) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val),
      "Ingresa un correo electrónico válido",
    ),
  password: z
    .string()
    .min(8, "Ingresa tu contraseña (mínimo 8 caracteres)")
    .max(128, "Máximo 128 caracteres"),
});

export const registroSchema = z
  .object({
    nombre: z
      .string()
      .trim()
      .min(2, "Ingresa tu nombre (mínimo 2 caracteres)")
      .max(80, "Máximo 80 caracteres"),
    apellido: z
      .string()
      .trim()
      .min(2, "Ingresa tu apellido (mínimo 2 caracteres)")
      .max(80, "Máximo 80 caracteres"),
    email: z
      .string()
      .trim()
      .toLowerCase()
      .max(254, "El correo es demasiado largo (máximo 254 caracteres)")
      .refine(
        (val) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val),
        "Ingresa un correo electrónico válido",
      ),
    telefono: z
      .string()
      .trim()
      .max(20, "Máximo 20 caracteres")
      .refine(
        (val) => val === "" || val.replace(/\D/g, "").length >= 7,
        "Ingresa un teléfono válido de al menos 7 dígitos",
      ),
    password: z
      .string()
      .min(8, "La contraseña debe tener al menos 8 caracteres")
      .max(128, "Máximo 128 caracteres"),
    confirmarPassword: z
      .string()
      .min(8, "Confirma tu contraseña")
      .max(128, "Máximo 128 caracteres"),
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
export type LoginDto = z.output<typeof loginSchema>;
export type RegistroInput = z.input<typeof registroSchema>;
export type RegistroDto = z.output<typeof registroSchema>;

export const actividadSesionSchema = z.object({
  ruta: z.string().trim().max(200).optional(),
});

export type ActividadSesionDto = z.output<typeof actividadSesionSchema>;

export interface AuthSessionResponse {
  usuario: UsuarioDto;
  mensaje: string;
}

export interface SesionActualResponse {
  usuario: UsuarioDto;
}

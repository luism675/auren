"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm, useWatch, type FieldPath } from "react-hook-form";
import {
  actualizarUsuarioSchema,
  ROLES,
  type ActualizarUsuarioInput,
  type Rol,
  type UsuarioDto,
} from "../../contracts";
import { useActualizarUsuario } from "../hooks/use-usuarios";
import { Button } from "@/shared/presentation/ui/button";
import { Select } from "@/shared/presentation/ui/select";
import { toast } from "@/shared/presentation/ui/toast";
import {
  Campo,
  CampoInput,
  CampoPassword,
  describedBy,
  manejarErrorApiPerfil,
} from "./campo-perfil";

const ROL_LABELS: Record<Rol, string> = {
  ADMIN: "Administrador",
  ASESOR: "Asesor",
  TECNICO: "Operario / Técnico",
};

const RESUMEN_ROL_CORTO: Record<Rol, string> = {
  ADMIN: "Acceso total al panel web, empleados, auditoría y configuración.",
  ASESOR: "Acceso comercial y operativo al panel web, sin administración ni auditoría.",
  TECNICO: "Opera desde la aplicación móvil en campo; no usa el panel web.",
};

const CAMPOS_EDITAR: Record<string, FieldPath<ActualizarUsuarioInput>> = {
  nombre: "nombre",
  apellido: "apellido",
  email: "email",
  telefono: "telefono",
  rol: "rol",
  activo: "activo",
  password: "password",
};

interface FormularioEditarEmpleadoProps {
  usuario: UsuarioDto;
  onCancelar: () => void;
  onGuardado: () => void;
}

export function FormularioEditarEmpleado({
  usuario,
  onCancelar,
  onGuardado,
}: FormularioEditarEmpleadoProps) {
  const actualizarUsuario = useActualizarUsuario();
  const {
    control,
    register,
    handleSubmit,
    setError,
    formState: { errors, isDirty },
  } = useForm<ActualizarUsuarioInput>({
    resolver: zodResolver(actualizarUsuarioSchema),
    mode: "onTouched",
    defaultValues: {
      nombre: usuario.nombre,
      apellido: usuario.apellido,
      email: usuario.email,
      telefono: usuario.telefono ?? "",
      rol: usuario.rol,
      activo: usuario.activo,
      password: "",
    },
  });

  const rolActual = useWatch({ control, name: "rol" }) ?? usuario.rol;

  async function onSubmit(values: ActualizarUsuarioInput) {
    try {
      const { password, ...rest } = values;
      const input: Partial<ActualizarUsuarioInput> = password ? { ...rest, password } : rest;
      await actualizarUsuario.mutateAsync({ id: usuario.id, input });
      toast.success("Empleado actualizado correctamente");
      onGuardado();
    } catch (error) {
      manejarErrorApiPerfil(
        error,
        CAMPOS_EDITAR,
        setError,
        "No pudimos guardar los cambios. Revisa tu conexión e intenta de nuevo.",
      );
    }
  }

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      noValidate
      className="flex min-h-0 flex-1 flex-col"
    >
      <div className="table-scroll flex min-h-0 flex-1 flex-col gap-4 overflow-auto px-5 py-4">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <CampoInput
            id="emp-split-nombre"
            label="Nombre"
            placeholder="Ej. Carolina"
            autoComplete="given-name"
            error={errors.nombre?.message}
            {...register("nombre")}
          />
          <CampoInput
            id="emp-split-apellido"
            label="Apellido"
            placeholder="Ej. Mejía Ospina"
            autoComplete="family-name"
            error={errors.apellido?.message}
            {...register("apellido")}
          />
          <CampoInput
            id="emp-split-email"
            type="email"
            inputMode="email"
            autoComplete="email"
            label="Correo electrónico"
            placeholder="Ej. carolina@auren.co"
            error={errors.email?.message}
            {...register("email")}
          />
          <CampoInput
            id="emp-split-telefono"
            type="tel"
            inputMode="tel"
            autoComplete="tel"
            label="Teléfono (opcional)"
            placeholder="Ej. 310 667 8912"
            hint="Se guardan solo los dígitos."
            error={errors.telefono?.message}
            {...register("telefono")}
          />
          <Campo
            id="emp-split-rol"
            label="Rol"
            hint={RESUMEN_ROL_CORTO[rolActual]}
            error={errors.rol?.message}
          >
            <Select
              id="emp-split-rol"
              aria-invalid={Boolean(errors.rol)}
              aria-describedby={describedBy("emp-split-rol", Boolean(errors.rol), true)}
              {...register("rol")}
            >
              {ROLES.map((rol) => (
                <option key={rol} value={rol}>
                  {ROL_LABELS[rol]}
                </option>
              ))}
            </Select>
          </Campo>
          <CampoPassword
            id="emp-split-password"
            autoComplete="new-password"
            label="Nueva contraseña (opcional)"
            placeholder="Déjalo vacío para mantenerla"
            hint="Mínimo 8 caracteres si deseas cambiarla."
            labelMostrar="Mostrar contraseña"
            labelOcultar="Ocultar contraseña"
            error={errors.password?.message}
            {...register("password")}
          />
        </div>
      </div>

      <div className="flex shrink-0 flex-col gap-3 border-t border-border bg-card px-5 py-3.5 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-xs text-muted-foreground" aria-live="polite">
          {isDirty ? (
            <span className="inline-flex items-center gap-1.5 font-medium text-warning">
              <span className="size-1.5 rounded-full bg-warning" aria-hidden="true" />
              Tienes cambios sin guardar
            </span>
          ) : (
            "Editando información del empleado"
          )}
        </p>

        <div className="flex flex-col-reverse gap-2 sm:flex-row sm:items-center">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={onCancelar}
            disabled={actualizarUsuario.isPending}
            className="w-full sm:w-auto"
          >
            Cancelar
          </Button>
          <Button
            type="submit"
            size="sm"
            disabled={actualizarUsuario.isPending}
            className="w-full sm:w-auto"
          >
            {actualizarUsuario.isPending ? "Guardando..." : "Guardar cambios"}
          </Button>
        </div>
      </div>
    </form>
  );
}

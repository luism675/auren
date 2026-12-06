"use client";

import { useId } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm, useWatch, type FieldPath } from "react-hook-form";
import {
  actualizarUsuarioSchema,
  ROLES,
  type ActualizarUsuarioInput,
  type UsuarioDto,
} from "../../contracts";
import { useActualizarUsuario } from "../hooks/use-usuarios";
import {
  mapearErrorApiEmpleado,
  RESUMEN_ROL_CORTO,
  ROL_LABELS,
} from "../lib/formato-empleado";
import { Select } from "@/shared/presentation/ui/select";
import { toast } from "@/shared/presentation/ui/toast";
import {
  buildFieldDescribedBy,
  CampoPasswordEmpleado,
  CampoTextoEmpleado,
  Field,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "./ui-campos-empleados";
import { Sheet } from "./ui-overlays-empleados";
import { ActionButton, Spinner } from "./ui-primitivos-empleados";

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
  const formId = useId();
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
  const pending = actualizarUsuario.isPending;

  async function onSubmit(values: ActualizarUsuarioInput) {
    try {
      const { password, ...rest } = values;
      const input: Partial<ActualizarUsuarioInput> = password ? { ...rest, password } : rest;
      await actualizarUsuario.mutateAsync({ id: usuario.id, input });
      toast.success("Empleado actualizado correctamente");
      onGuardado();
    } catch (error) {
      mapearErrorApiEmpleado(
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
      <Sheet.Body>
        <FieldGroup className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <CampoTextoEmpleado
            id={`${formId}-nombre`}
            label="Nombre"
            placeholder="Ej. Carolina"
            autoComplete="given-name"
            disabled={pending}
            error={errors.nombre?.message}
            {...register("nombre")}
          />
          <CampoTextoEmpleado
            id={`${formId}-apellido`}
            label="Apellido"
            placeholder="Ej. Mejía Ospina"
            autoComplete="family-name"
            disabled={pending}
            error={errors.apellido?.message}
            {...register("apellido")}
          />
          <CampoTextoEmpleado
            id={`${formId}-email`}
            type="email"
            inputMode="email"
            autoComplete="email"
            label="Correo electrónico"
            placeholder="Ej. carolina@auren.co"
            disabled={pending}
            error={errors.email?.message}
            {...register("email")}
          />
          <CampoTextoEmpleado
            id={`${formId}-telefono`}
            type="tel"
            inputMode="tel"
            autoComplete="tel"
            label="Teléfono (opcional)"
            placeholder="Ej. 310 667 8912"
            hint="Se guardan solo los dígitos."
            disabled={pending}
            error={errors.telefono?.message}
            {...register("telefono")}
          />
          <Field
            id={`${formId}-rol`}
            invalid={Boolean(errors.rol)}
            disabled={pending}
          >
            <FieldLabel>Rol</FieldLabel>
            <Select
              id={`${formId}-rol`}
              disabled={pending}
              aria-invalid={Boolean(errors.rol)}
              aria-describedby={buildFieldDescribedBy(`${formId}-rol`, Boolean(errors.rol), true)}
              {...register("rol")}
            >
              {ROLES.map((rol) => (
                <option key={rol} value={rol}>
                  {ROL_LABELS[rol]}
                </option>
              ))}
            </Select>
            <FieldDescription>{RESUMEN_ROL_CORTO[rolActual]}</FieldDescription>
            <FieldError>{errors.rol?.message}</FieldError>
          </Field>
          <CampoPasswordEmpleado
            id={`${formId}-password`}
            autoComplete="new-password"
            label="Nueva contraseña (opcional)"
            placeholder="Déjalo vacío para mantenerla"
            hint="Mínimo 8 caracteres si deseas cambiarla."
            disabled={pending}
            error={errors.password?.message}
            {...register("password")}
          />
        </FieldGroup>
      </Sheet.Body>

      <Sheet.Footer className="sm:justify-between">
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
          <ActionButton
            type="button"
            variant="outline"
            size="sm"
            onClick={onCancelar}
            disabled={pending}
            className="w-full sm:w-auto"
          >
            Cancelar
          </ActionButton>
          <ActionButton
            type="submit"
            size="sm"
            disabled={pending}
            className="w-full sm:w-auto"
          >
            {pending ? <Spinner data-icon="inline-start" /> : null}
            <span>{pending ? "Guardando..." : "Guardar cambios"}</span>
          </ActionButton>
        </div>
      </Sheet.Footer>
    </form>
  );
}

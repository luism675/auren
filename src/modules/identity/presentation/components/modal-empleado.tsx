"use client";

import { useId } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm, useWatch, type FieldPath } from "react-hook-form";
import { crearUsuarioSchema, ROLES, type CrearUsuarioInput } from "../../contracts";
import { useActualizarUsuario, useCrearUsuario } from "../hooks/use-usuarios";
import {
  getNombreCompletoEmpleado,
  mapearErrorApiEmpleado,
  RESUMEN_ROL_CORTO,
  ROL_LABELS,
} from "../lib/formato-empleado";
import { ApiError } from "@/shared/presentation/api-client";
import { Dialog } from "@/shared/presentation/ui/dialog";
import { Select } from "@/shared/presentation/ui/select";
import { toast } from "@/shared/presentation/ui/toast";
import { useEmpleados } from "./empleados-provider";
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
import { AlertDialog } from "./ui-overlays-empleados";
import { ActionButton, Spinner } from "./ui-primitivos-empleados";

const CAMPOS_CREAR: Record<string, FieldPath<CrearUsuarioInput>> = {
  nombre: "nombre",
  apellido: "apellido",
  email: "email",
  telefono: "telefono",
  rol: "rol",
  password: "password",
};

function FormCrearEmpleado({ onClose }: { onClose: () => void }) {
  const formId = useId();
  const crearUsuario = useCrearUsuario();
  const {
    control,
    register,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm<CrearUsuarioInput>({
    resolver: zodResolver(crearUsuarioSchema),
    mode: "onTouched",
    defaultValues: {
      nombre: "",
      apellido: "",
      email: "",
      telefono: "",
      rol: "TECNICO",
      password: "",
    },
  });

  const rolActual = useWatch({ control, name: "rol" }) ?? "TECNICO";
  const pending = crearUsuario.isPending;

  async function onSubmit(values: CrearUsuarioInput) {
    try {
      await crearUsuario.mutateAsync(values);
      toast.success("Empleado creado correctamente");
      onClose();
    } catch (error) {
      mapearErrorApiEmpleado(
        error,
        CAMPOS_CREAR,
        setError,
        "No pudimos crear el empleado. Revisa tu conexión e intenta de nuevo.",
      );
    }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="flex flex-col gap-5">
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
        <Field id={`${formId}-rol`} invalid={Boolean(errors.rol)} disabled={pending}>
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
          label="Contraseña"
          placeholder="Mínimo 8 caracteres"
          disabled={pending}
          error={errors.password?.message}
          {...register("password")}
        />
      </FieldGroup>

      <div className="flex flex-col-reverse gap-2.5 border-t border-border pt-4 sm:flex-row sm:justify-end">
        <ActionButton
          type="button"
          variant="outline"
          onClick={onClose}
          disabled={pending}
          className="w-full sm:w-auto"
        >
          Cancelar
        </ActionButton>
        <ActionButton type="submit" disabled={pending} className="w-full sm:w-auto">
          {pending ? <Spinner data-icon="inline-start" /> : null}
          <span>{pending ? "Guardando..." : "Crear empleado"}</span>
        </ActionButton>
      </div>
    </form>
  );
}

export function ModalCrearEmpleado() {
  const {
    state: { crearAbierto },
    actions: { cerrarCrear },
  } = useEmpleados();

  return (
    <Dialog
      open={crearAbierto}
      onClose={cerrarCrear}
      title="Crear empleado"
      description="Registra un administrador, asesor u operario para tu equipo."
      size="md"
    >
      {crearAbierto ? <FormCrearEmpleado onClose={cerrarCrear} /> : null}
    </Dialog>
  );
}

export function ModalConfirmarEstadoEmpleado() {
  const {
    state: { empleadoEstado },
    actions: { cerrarCambioEstado },
  } = useEmpleados();

  const actualizarUsuario = useActualizarUsuario();
  const nombreCompleto = empleadoEstado ? getNombreCompletoEmpleado(empleadoEstado) : "";
  const desactivar = empleadoEstado?.activo ?? false;
  const pending = actualizarUsuario.isPending;

  async function handleConfirmar() {
    if (!empleadoEstado) return;
    try {
      await actualizarUsuario.mutateAsync({
        id: empleadoEstado.id,
        input: { activo: !empleadoEstado.activo },
      });
      toast.success(
        empleadoEstado.activo
          ? `${nombreCompleto} quedó inactivo`
          : `${nombreCompleto} quedó activo`,
      );
      cerrarCambioEstado();
    } catch (error) {
      toast.error(
        error instanceof ApiError
          ? error.message
          : "No pudimos actualizar el estado. Revisa tu conexión e intenta de nuevo.",
      );
    }
  }

  return (
    <AlertDialog.Root
      open={empleadoEstado !== null}
      onClose={cerrarCambioEstado}
      closeDisabled={pending}
      size="sm"
    >
      {empleadoEstado ? (
        <>
          <AlertDialog.Header>
            <AlertDialog.Title>
              {desactivar ? "Desactivar empleado" : "Activar empleado"}
            </AlertDialog.Title>
            <AlertDialog.Description>
              {desactivar
                ? `¿Seguro que deseas desactivar a ${nombreCompleto}?`
                : `¿Deseas activar nuevamente a ${nombreCompleto}?`}
            </AlertDialog.Description>
          </AlertDialog.Header>

          <AlertDialog.Body>
            <p className="text-sm leading-relaxed text-muted-foreground">
              {desactivar
                ? `${nombreCompleto} dejará de aparecer disponible para nuevas asignaciones y no podrá acceder al sistema hasta que lo actives de nuevo.`
                : `${nombreCompleto} volverá a estar activo para ingresar al sistema y recibir asignaciones operativas.`}
            </p>
          </AlertDialog.Body>

          <AlertDialog.Footer>
            <ActionButton
              type="button"
              variant="outline"
              onClick={cerrarCambioEstado}
              disabled={pending}
              className="w-full sm:w-auto"
            >
              Cancelar
            </ActionButton>
            <ActionButton
              type="button"
              variant={desactivar ? "destructive" : "primary"}
              onClick={handleConfirmar}
              disabled={pending}
              className="w-full sm:w-auto"
            >
              {pending ? <Spinner data-icon="inline-start" /> : null}
              <span>
                {pending
                  ? "Guardando..."
                  : desactivar
                    ? "Desactivar empleado"
                    : "Activar empleado"}
              </span>
            </ActionButton>
          </AlertDialog.Footer>
        </>
      ) : null}
    </AlertDialog.Root>
  );
}

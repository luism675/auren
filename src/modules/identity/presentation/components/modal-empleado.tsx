"use client";

import { forwardRef, type ReactNode } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm, type FieldPath, type FieldValues, type UseFormSetError } from "react-hook-form";
import {
  actualizarUsuarioSchema,
  crearUsuarioSchema,
  ROLES,
  type ActualizarUsuarioInput,
  type CrearUsuarioInput,
  type Rol,
  type UsuarioDto,
} from "../../contracts";
import { useActualizarUsuario, useCrearUsuario } from "../hooks/use-usuarios";
import { ApiError } from "@/shared/presentation/api-client";
import { Button } from "@/shared/presentation/ui/button";
import { Dialog } from "@/shared/presentation/ui/dialog";
import { Input, type InputProps } from "@/shared/presentation/ui/input";
import { Label } from "@/shared/presentation/ui/label";
import { Select } from "@/shared/presentation/ui/select";
import { toast } from "@/shared/presentation/ui/toast";

const ROL_LABELS: Record<Rol, string> = {
  ADMIN: "Administrador",
  ASESOR: "Asesor",
  TECNICO: "Operario / Técnico",
};

const CAMPOS_CREAR: Record<string, FieldPath<CrearUsuarioInput>> = {
  nombre: "nombre", apellido: "apellido", email: "email", telefono: "telefono", rol: "rol", password: "password",
};

const CAMPOS_EDITAR: Record<string, FieldPath<ActualizarUsuarioInput>> = {
  nombre: "nombre", apellido: "apellido", email: "email", telefono: "telefono", rol: "rol", activo: "activo", password: "password",
};

function describedBy(id: string, hasError: boolean, hasHint = false): string | undefined {
  if (!hasHint && !hasError) return undefined;
  return [hasHint ? `${id}-hint` : "", hasError ? `${id}-error` : ""].filter(Boolean).join(" ");
}

function Campo({ id, label, error, hint, children }: {
  id: string; label: string; error?: string; hint?: string; children: ReactNode;
}) {
  return (
    <div className="space-y-1.5">
      <Label htmlFor={id}>{label}</Label>
      {children}
      {hint ? <p id={`${id}-hint`} className="text-xs text-muted-foreground">{hint}</p> : null}
      {error ? <p id={`${id}-error`} role="alert" className="text-xs text-destructive">{error}</p> : null}
    </div>
  );
}

interface CampoInputProps extends Omit<InputProps, "id"> {
  id: string; label: string; error?: string; hint?: string;
}

const CampoInput = forwardRef<HTMLInputElement, CampoInputProps>(
  ({ id, label, error, hint, ...props }, ref) => (
    <Campo id={id} label={label} error={error} hint={hint}>
      <Input ref={ref} id={id} aria-invalid={Boolean(error)} aria-describedby={describedBy(id, Boolean(error), Boolean(hint))} {...props} />
    </Campo>
  ),
);
CampoInput.displayName = "CampoInput";

function manejarErrorApi<T extends FieldValues>(
  error: unknown,
  camposMap: Record<string, FieldPath<T>>,
  setError: UseFormSetError<T>,
  fallbackMessage: string,
) {
  if (error instanceof ApiError) {
    for (const detail of error.details ?? []) {
      const field = camposMap[detail.path];
      if (field) setError(field, { message: detail.message });
    }
    const emailField = camposMap.email;
    if (emailField && error.code === "CONFLICT" && !error.details?.length && error.message.toLowerCase().includes("correo")) {
      setError(emailField, { message: error.message });
    }
    toast.error(error.message);
    return;
  }
  toast.error(fallbackMessage);
}

function FormCrearEmpleado({ onClose }: { onClose: () => void }) {
  const crearUsuario = useCrearUsuario();
  const { register, handleSubmit, setError, formState: { errors } } = useForm<CrearUsuarioInput>({
    resolver: zodResolver(crearUsuarioSchema),
    mode: "onTouched",
    defaultValues: { nombre: "", apellido: "", email: "", telefono: "", rol: "TECNICO", password: "" },
  });

  async function onSubmit(values: CrearUsuarioInput) {
    try {
      await crearUsuario.mutateAsync(values);
      toast.success("Empleado creado correctamente");
      onClose();
    } catch (error) {
      manejarErrorApi(error, CAMPOS_CREAR, setError, "No pudimos crear el empleado. Revisa tu conexión e intenta de nuevo.");
    }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-5">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <CampoInput id="emp-create-nombre" label="Nombre" placeholder="Ej. Carolina" autoComplete="given-name" error={errors.nombre?.message} {...register("nombre")} />
        <CampoInput id="emp-create-apellido" label="Apellido" placeholder="Ej. Mejía Ospina" autoComplete="family-name" error={errors.apellido?.message} {...register("apellido")} />
        <CampoInput id="emp-create-email" type="email" inputMode="email" autoComplete="email" label="Correo electrónico" placeholder="Ej. carolina@auren.co" error={errors.email?.message} {...register("email")} />
        <CampoInput id="emp-create-telefono" type="tel" inputMode="tel" autoComplete="tel" label="Teléfono (opcional)" placeholder="Ej. 310 667 8912" hint="Se guardan solo los dígitos." error={errors.telefono?.message} {...register("telefono")} />
        <Campo id="emp-create-rol" label="Rol" error={errors.rol?.message}>
          <Select id="emp-create-rol" aria-invalid={Boolean(errors.rol)} aria-describedby={describedBy("emp-create-rol", Boolean(errors.rol))} {...register("rol")}>
            {ROLES.map((rol) => <option key={rol} value={rol}>{ROL_LABELS[rol]}</option>)}
          </Select>
        </Campo>
        <CampoInput id="emp-create-password" type="password" autoComplete="new-password" label="Contraseña" placeholder="Mínimo 8 caracteres" error={errors.password?.message} {...register("password")} />
      </div>
      <div className="flex flex-col-reverse gap-2.5 border-t border-border pt-4 sm:flex-row sm:justify-end">
        <Button variant="outline" onClick={onClose} disabled={crearUsuario.isPending} className="w-full sm:w-auto">Cancelar</Button>
        <Button type="submit" disabled={crearUsuario.isPending} className="w-full sm:w-auto">
          {crearUsuario.isPending ? "Guardando..." : "Crear empleado"}
        </Button>
      </div>
    </form>
  );
}

function FormEditarEmpleado({ empleado, onClose }: { empleado: UsuarioDto; onClose: () => void }) {
  const actualizarUsuario = useActualizarUsuario();
  const { register, handleSubmit, setError, formState: { errors } } = useForm<ActualizarUsuarioInput>({
    resolver: zodResolver(actualizarUsuarioSchema),
    mode: "onTouched",
    defaultValues: {
      nombre: empleado.nombre,
      apellido: empleado.apellido,
      email: empleado.email,
      telefono: empleado.telefono ?? "",
      rol: empleado.rol,
      activo: empleado.activo,
      password: "",
    },
  });

  async function onSubmit(values: ActualizarUsuarioInput) {
    try {
      const { password, ...rest } = values;
      const input: Partial<ActualizarUsuarioInput> = password ? { ...rest, password } : rest;
      await actualizarUsuario.mutateAsync({ id: empleado.id, input });
      toast.success("Empleado actualizado correctamente");
      onClose();
    } catch (error) {
      manejarErrorApi(error, CAMPOS_EDITAR, setError, "No pudimos guardar los cambios. Revisa tu conexión e intenta de nuevo.");
    }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-5">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <CampoInput id="emp-edit-nombre" label="Nombre" placeholder="Ej. Carolina" autoComplete="given-name" error={errors.nombre?.message} {...register("nombre")} />
        <CampoInput id="emp-edit-apellido" label="Apellido" placeholder="Ej. Mejía Ospina" autoComplete="family-name" error={errors.apellido?.message} {...register("apellido")} />
        <CampoInput id="emp-edit-email" type="email" inputMode="email" autoComplete="email" label="Correo electrónico" placeholder="Ej. carolina@auren.co" error={errors.email?.message} {...register("email")} />
        <CampoInput id="emp-edit-telefono" type="tel" inputMode="tel" autoComplete="tel" label="Teléfono (opcional)" placeholder="Ej. 310 667 8912" hint="Se guardan solo los dígitos." error={errors.telefono?.message} {...register("telefono")} />
        <Campo id="emp-edit-rol" label="Rol" error={errors.rol?.message}>
          <Select id="emp-edit-rol" aria-invalid={Boolean(errors.rol)} aria-describedby={describedBy("emp-edit-rol", Boolean(errors.rol))} {...register("rol")}>
            {ROLES.map((rol) => <option key={rol} value={rol}>{ROL_LABELS[rol]}</option>)}
          </Select>
        </Campo>
        <CampoInput id="emp-edit-password" type="password" autoComplete="new-password" label="Nueva contraseña (opcional)" placeholder="Déjalo vacío para mantenerla" error={errors.password?.message} {...register("password")} />
      </div>
      <div className="flex flex-col-reverse gap-2.5 border-t border-border pt-4 sm:flex-row sm:justify-end">
        <Button variant="outline" onClick={onClose} disabled={actualizarUsuario.isPending} className="w-full sm:w-auto">Cancelar</Button>
        <Button type="submit" disabled={actualizarUsuario.isPending} className="w-full sm:w-auto">
          {actualizarUsuario.isPending ? "Guardando..." : "Guardar cambios"}
        </Button>
      </div>
    </form>
  );
}

export function ModalEmpleadoForm({ open, empleado, onClose }: {
  open: boolean; empleado: UsuarioDto | null; onClose: () => void;
}) {
  const esEdicion = empleado !== null;
  return (
    <Dialog
      open={open}
      onClose={onClose}
      title={esEdicion ? "Editar empleado" : "Crear empleado"}
      description={
        esEdicion
          ? `Actualiza la información de ${empleado.nombre} ${empleado.apellido}.`
          : "Registra un administrador, asesor u operario para tu equipo."
      }
      size="md"
    >
      {empleado ? <FormEditarEmpleado key={empleado.id} empleado={empleado} onClose={onClose} /> : <FormCrearEmpleado key="new" onClose={onClose} />}
    </Dialog>
  );
}

export function ModalConfirmarEstadoEmpleado({ empleado, onClose }: {
  empleado: UsuarioDto | null; onClose: () => void;
}) {
  const actualizarUsuario = useActualizarUsuario();
  const nombreCompleto = empleado ? `${empleado.nombre} ${empleado.apellido}`.trim() : "";
  const desactivar = empleado?.activo ?? false;

  async function handleConfirmar() {
    if (!empleado) return;
    try {
      await actualizarUsuario.mutateAsync({ id: empleado.id, input: { activo: !empleado.activo } });
      toast.success(empleado.activo ? `${nombreCompleto} quedó inactivo` : `${nombreCompleto} quedó activo`);
      onClose();
    } catch (error) {
      toast.error(error instanceof ApiError ? error.message : "No pudimos actualizar el estado. Revisa tu conexión e intenta de nuevo.");
    }
  }

  return (
    <Dialog
      open={empleado !== null}
      onClose={onClose}
      size="sm"
      title={desactivar ? "Desactivar empleado" : "Activar empleado"}
      description={empleado ? (desactivar ? `¿Seguro que deseas desactivar a ${nombreCompleto}?` : `¿Deseas activar nuevamente a ${nombreCompleto}?`) : undefined}
    >
      {empleado ? (
        <div className="space-y-5">
          <p className="text-sm leading-relaxed text-muted-foreground">
            {desactivar
              ? `${nombreCompleto} dejará de aparecer disponible para nuevas asignaciones y no podrá acceder al sistema hasta que lo actives de nuevo.`
              : `${nombreCompleto} volverá a estar activo para ingresar al sistema y recibir asignaciones operativas.`}
          </p>
          <div className="flex flex-col-reverse gap-2.5 sm:flex-row sm:justify-end">
            <Button variant="outline" onClick={onClose} disabled={actualizarUsuario.isPending} className="w-full sm:w-auto">Cancelar</Button>
            <Button variant={desactivar ? "destructive" : "primary"} onClick={handleConfirmar} disabled={actualizarUsuario.isPending} className="w-full sm:w-auto">
              {actualizarUsuario.isPending ? "Guardando..." : desactivar ? "Desactivar empleado" : "Activar empleado"}
            </Button>
          </div>
        </div>
      ) : null}
    </Dialog>
  );
}

"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm, type FieldPath } from "react-hook-form";
import { crearUsuarioSchema, ROLES, type CrearUsuarioInput, type Rol, type UsuarioDto } from "../../contracts";
import { useActualizarUsuario, useCrearUsuario } from "../hooks/use-usuarios";
import { ApiError } from "@/shared/presentation/api-client";
import { Button } from "@/shared/presentation/ui/button";
import { Dialog } from "@/shared/presentation/ui/dialog";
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

const CAMPOS_CREAR: Record<string, FieldPath<CrearUsuarioInput>> = {
  nombre: "nombre",
  apellido: "apellido",
  email: "email",
  telefono: "telefono",
  rol: "rol",
  password: "password",
};

function FormCrearEmpleado({ onClose }: { onClose: () => void }) {
  const crearUsuario = useCrearUsuario();
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm<CrearUsuarioInput>({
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
      manejarErrorApiPerfil(
        error,
        CAMPOS_CREAR,
        setError,
        "No pudimos crear el empleado. Revisa tu conexión e intenta de nuevo.",
      );
    }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="flex flex-col gap-5">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <CampoInput
          id="emp-create-nombre"
          label="Nombre"
          placeholder="Ej. Carolina"
          autoComplete="given-name"
          error={errors.nombre?.message}
          {...register("nombre")}
        />
        <CampoInput
          id="emp-create-apellido"
          label="Apellido"
          placeholder="Ej. Mejía Ospina"
          autoComplete="family-name"
          error={errors.apellido?.message}
          {...register("apellido")}
        />
        <CampoInput
          id="emp-create-email"
          type="email"
          inputMode="email"
          autoComplete="email"
          label="Correo electrónico"
          placeholder="Ej. carolina@auren.co"
          error={errors.email?.message}
          {...register("email")}
        />
        <CampoInput
          id="emp-create-telefono"
          type="tel"
          inputMode="tel"
          autoComplete="tel"
          label="Teléfono (opcional)"
          placeholder="Ej. 310 667 8912"
          hint="Se guardan solo los dígitos."
          error={errors.telefono?.message}
          {...register("telefono")}
        />
        <Campo id="emp-create-rol" label="Rol" error={errors.rol?.message}>
          <Select
            id="emp-create-rol"
            aria-invalid={Boolean(errors.rol)}
            aria-describedby={describedBy("emp-create-rol", Boolean(errors.rol))}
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
          id="emp-create-password"
          autoComplete="new-password"
          label="Contraseña"
          placeholder="Mínimo 8 caracteres"
          labelMostrar="Mostrar contraseña"
          labelOcultar="Ocultar contraseña"
          error={errors.password?.message}
          {...register("password")}
        />
      </div>
      <div className="flex flex-col-reverse gap-2.5 border-t border-border pt-4 sm:flex-row sm:justify-end">
        <Button
          variant="outline"
          onClick={onClose}
          disabled={crearUsuario.isPending}
          className="w-full sm:w-auto"
        >
          Cancelar
        </Button>
        <Button type="submit" disabled={crearUsuario.isPending} className="w-full sm:w-auto">
          {crearUsuario.isPending ? "Guardando..." : "Crear empleado"}
        </Button>
      </div>
    </form>
  );
}

export function ModalCrearEmpleado({ open, onClose }: { open: boolean; onClose: () => void }) {
  return (
    <Dialog
      open={open}
      onClose={onClose}
      title="Crear empleado"
      description="Registra un administrador, asesor u operario para tu equipo."
      size="md"
    >
      {open ? <FormCrearEmpleado onClose={onClose} /> : null}
    </Dialog>
  );
}

export function ModalConfirmarEstadoEmpleado({
  empleado,
  onClose,
}: {
  empleado: UsuarioDto | null;
  onClose: () => void;
}) {
  const actualizarUsuario = useActualizarUsuario();
  const nombreCompleto = empleado ? `${empleado.nombre} ${empleado.apellido}`.trim() : "";
  const desactivar = empleado?.activo ?? false;

  async function handleConfirmar() {
    if (!empleado) return;
    try {
      await actualizarUsuario.mutateAsync({ id: empleado.id, input: { activo: !empleado.activo } });
      toast.success(
        empleado.activo ? `${nombreCompleto} quedó inactivo` : `${nombreCompleto} quedó activo`,
      );
      onClose();
    } catch (error) {
      toast.error(
        error instanceof ApiError
          ? error.message
          : "No pudimos actualizar el estado. Revisa tu conexión e intenta de nuevo.",
      );
    }
  }

  return (
    <Dialog
      open={empleado !== null}
      onClose={onClose}
      size="sm"
      title={desactivar ? "Desactivar empleado" : "Activar empleado"}
      description={
        empleado
          ? desactivar
            ? `¿Seguro que deseas desactivar a ${nombreCompleto}?`
            : `¿Deseas activar nuevamente a ${nombreCompleto}?`
          : undefined
      }
    >
      {empleado ? (
        <div className="flex flex-col gap-5">
          <p className="text-sm leading-relaxed text-muted-foreground">
            {desactivar
              ? `${nombreCompleto} dejará de aparecer disponible para nuevas asignaciones y no podrá acceder al sistema hasta que lo actives de nuevo.`
              : `${nombreCompleto} volverá a estar activo para ingresar al sistema y recibir asignaciones operativas.`}
          </p>
          <div className="flex flex-col-reverse gap-2.5 sm:flex-row sm:justify-end">
            <Button
              variant="outline"
              onClick={onClose}
              disabled={actualizarUsuario.isPending}
              className="w-full sm:w-auto"
            >
              Cancelar
            </Button>
            <Button
              variant={desactivar ? "destructive" : "primary"}
              onClick={handleConfirmar}
              disabled={actualizarUsuario.isPending}
              className="w-full sm:w-auto"
            >
              {actualizarUsuario.isPending
                ? "Guardando..."
                : desactivar
                  ? "Desactivar empleado"
                  : "Activar empleado"}
            </Button>
          </div>
        </div>
      ) : null}
    </Dialog>
  );
}

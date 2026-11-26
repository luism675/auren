"use client";

import { useEffect, useMemo } from "react";
import { useRouter } from "next/navigation";
import { zodResolver } from "@hookform/resolvers/zod";
import { RotateCcw, UserCheck } from "lucide-react";
import { useForm, useWatch, type FieldPath } from "react-hook-form";
import {
  actualizarMiPerfilSchema,
  type ActualizarMiPerfilInput,
  type UsuarioDto,
} from "../../contracts";
import { useActualizarMiPerfil } from "../hooks/use-usuarios";
import { Button } from "@/shared/presentation/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/shared/presentation/ui/card";
import { toast } from "@/shared/presentation/ui/toast";
import { CampoInput, manejarErrorApiPerfil } from "./campo-perfil";

const CAMPOS_PERFIL: Record<string, FieldPath<ActualizarMiPerfilInput>> = {
  nombre: "nombre",
  apellido: "apellido",
  email: "email",
  telefono: "telefono",
};

function valoresIguales(
  a: ActualizarMiPerfilInput,
  b: ActualizarMiPerfilInput,
): boolean {
  return (
    a.nombre === b.nombre &&
    a.apellido === b.apellido &&
    a.email === b.email &&
    a.telefono === b.telefono
  );
}

export function FormularioDatosPerfil({
  usuario,
  borrador,
  onBorradorChange,
}: {
  usuario: UsuarioDto;
  borrador?: ActualizarMiPerfilInput | null;
  onBorradorChange?: (
    borrador: ActualizarMiPerfilInput | null,
    dirty: boolean,
  ) => void;
}) {
  const router = useRouter();
  const actualizarPerfil = useActualizarMiPerfil();

  const valoresGuardados = useMemo<ActualizarMiPerfilInput>(
    () => ({
      nombre: usuario.nombre,
      apellido: usuario.apellido,
      email: usuario.email,
      telefono: usuario.telefono ?? "",
    }),
    [usuario.nombre, usuario.apellido, usuario.email, usuario.telefono],
  );

  const {
    control,
    register,
    handleSubmit,
    reset,
    setError,
    formState: { errors },
  } = useForm<ActualizarMiPerfilInput>({
    resolver: zodResolver(actualizarMiPerfilSchema),
    mode: "onTouched",
    defaultValues: borrador ?? valoresGuardados,
  });

  const actuales = useWatch({ control });
  const snapshotActual = useMemo<ActualizarMiPerfilInput>(
    () => ({
      nombre: actuales.nombre ?? valoresGuardados.nombre,
      apellido: actuales.apellido ?? valoresGuardados.apellido,
      email: actuales.email ?? valoresGuardados.email,
      telefono: actuales.telefono ?? valoresGuardados.telefono,
    }),
    [
      actuales.nombre,
      actuales.apellido,
      actuales.email,
      actuales.telefono,
      valoresGuardados,
    ],
  );

  const hayCambios = !valoresIguales(snapshotActual, valoresGuardados);

  useEffect(() => {
    onBorradorChange?.(hayCambios ? snapshotActual : null, hayCambios);
  }, [hayCambios, snapshotActual, onBorradorChange]);

  function descartarCambios() {
    reset(valoresGuardados);
    onBorradorChange?.(null, false);
  }

  async function onSubmit(values: ActualizarMiPerfilInput) {
    try {
      const res = await actualizarPerfil.mutateAsync(values);
      const nuevosGuardados: ActualizarMiPerfilInput = {
        nombre: res.usuario.nombre,
        apellido: res.usuario.apellido,
        email: res.usuario.email,
        telefono: res.usuario.telefono ?? "",
      };
      reset(nuevosGuardados);
      onBorradorChange?.(null, false);
      toast.success("Perfil actualizado correctamente");
      router.refresh();
    } catch (error) {
      manejarErrorApiPerfil(
        error,
        CAMPOS_PERFIL,
        setError,
        "No pudimos actualizar tu perfil. Revisa tu conexión e intenta de nuevo.",
      );
    }
  }

  return (
    <Card className="flex flex-col 2xl:h-full">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <UserCheck className="size-4 shrink-0 text-primary" aria-hidden="true" />
          <span>Datos personales</span>
        </CardTitle>
        <CardDescription>
          Actualiza tu nombre, correo electrónico de acceso y número de contacto.
        </CardDescription>
      </CardHeader>

      <CardContent className="flex flex-1 flex-col">
        <form onSubmit={handleSubmit(onSubmit)} noValidate className="flex flex-1 flex-col gap-5">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <CampoInput
              id="perfil-nombre"
              label="Nombre"
              placeholder="Ej. Carolina"
              autoComplete="given-name"
              error={errors.nombre?.message}
              {...register("nombre")}
            />
            <CampoInput
              id="perfil-apellido"
              label="Apellido"
              placeholder="Ej. Mejía Ospina"
              autoComplete="family-name"
              error={errors.apellido?.message}
              {...register("apellido")}
            />
            <CampoInput
              id="perfil-email"
              type="email"
              inputMode="email"
              autoComplete="email"
              label="Correo electrónico"
              placeholder="Ej. carolina@auren.co"
              error={errors.email?.message}
              {...register("email")}
            />
            <CampoInput
              id="perfil-telefono"
              type="tel"
              inputMode="tel"
              autoComplete="tel"
              label="Teléfono (opcional)"
              placeholder="Ej. 310 667 8912"
              hint="Se guardan solo los dígitos para contacto directo."
              error={errors.telefono?.message}
              {...register("telefono")}
            />
          </div>

          <div className="mt-auto flex flex-col gap-3 border-t border-border pt-4 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-xs text-muted-foreground" aria-live="polite">
              {hayCambios ? (
                <span className="inline-flex items-center gap-1.5 font-medium text-warning">
                  <span className="size-1.5 rounded-full bg-warning" aria-hidden="true" />
                  Tienes cambios sin guardar
                </span>
              ) : (
                "Tus datos personales están actualizados."
              )}
            </p>

            <div className="flex flex-col-reverse gap-2 sm:flex-row sm:items-center">
              {hayCambios ? (
                <Button
                  type="button"
                  variant="ghost"
                  onClick={descartarCambios}
                  disabled={actualizarPerfil.isPending}
                  className="w-full sm:w-auto"
                >
                  <RotateCcw className="size-3.5 shrink-0" aria-hidden="true" />
                  <span>Descartar</span>
                </Button>
              ) : null}

              <Button
                type="submit"
                disabled={!hayCambios || actualizarPerfil.isPending}
                className="w-full sm:w-auto"
              >
                {actualizarPerfil.isPending ? "Guardando..." : "Guardar cambios"}
              </Button>
            </div>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}

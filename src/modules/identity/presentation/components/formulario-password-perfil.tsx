"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Check, Circle, KeyRound } from "lucide-react";
import { useForm, useWatch, type FieldPath } from "react-hook-form";
import {
  cambiarMiPasswordSchema,
  type CambiarMiPasswordInput,
} from "../../contracts";
import { useCambiarMiPassword } from "../hooks/use-usuarios";
import { Button } from "@/shared/presentation/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/shared/presentation/ui/card";
import { toast } from "@/shared/presentation/ui/toast";
import { cn } from "@/shared/presentation/ui/utils";
import { CampoPassword, manejarErrorApiPerfil } from "./campo-perfil";

const CAMPOS_PASSWORD: Record<string, FieldPath<CambiarMiPasswordInput>> = {
  passwordActual: "passwordActual",
  passwordNueva: "passwordNueva",
  confirmarPassword: "confirmarPassword",
};

function FuerzaPassword({
  nueva,
  confirmar,
}: {
  nueva: string;
  confirmar: string;
}) {
  const tieneLongitudMinima = nueva.length >= 8;
  const tieneVariedad = /[A-Za-z]/.test(nueva) && /[\d\W_]/.test(nueva);
  const esLarga = nueva.length >= 12;
  const coinciden = confirmar.length > 0 && nueva === confirmar;

  const nivel =
    nueva.length === 0
      ? 0
      : tieneLongitudMinima && tieneVariedad && esLarga
        ? 3
        : tieneLongitudMinima && tieneVariedad
          ? 2
          : 1;

  const etiquetaNivel =
    nivel === 0
      ? "Ingresa una nueva contraseña"
      : nivel === 1
        ? "Básica"
        : nivel === 2
          ? "Buena"
          : "Fuerte";

  const colorSegmento =
    nivel === 1 ? "bg-warning" : nivel === 2 ? "bg-info" : "bg-success";

  const requisitos = [
    { cumplido: tieneLongitudMinima, texto: "Mínimo 8 caracteres" },
    { cumplido: tieneVariedad, texto: "Combina letras con números o símbolos" },
    { cumplido: coinciden, texto: "La confirmación coincide" },
  ] as const;

  return (
    <div className="flex flex-col gap-2.5 rounded-xl border border-border bg-surface-subtle/35 p-3.5">
      <div className="flex items-center justify-between gap-2 text-xs">
        <span className="font-medium text-muted-foreground">Seguridad de la clave</span>
        <span
          className={cn(
            "font-semibold",
            nivel === 0 && "text-muted-foreground",
            nivel === 1 && "text-warning",
            nivel === 2 && "text-info",
            nivel === 3 && "text-success",
          )}
        >
          {etiquetaNivel}
        </span>
      </div>

      <div className="grid grid-cols-3 gap-1.5" aria-hidden="true">
        {[1, 2, 3].map((paso) => {
          const activo = nivel >= paso;
          return (
            <div key={paso} className="h-1.5 overflow-hidden rounded-full bg-border">
              <div
                className={cn(
                  "h-full w-full origin-left rounded-full transition-[transform,background-color] duration-200 ease-[cubic-bezier(0.23,1,0.32,1)]",
                  activo ? colorSegmento : "bg-transparent",
                )}
                style={{ transform: activo ? "scaleX(1)" : "scaleX(0)" }}
              />
            </div>
          );
        })}
      </div>

      <ul className="grid gap-1.5 sm:grid-cols-3">
        {requisitos.map((item) => (
          <li
            key={item.texto}
            className={cn(
              "flex items-center gap-1.5 text-xs transition-colors duration-150",
              item.cumplido ? "font-medium text-foreground" : "text-muted-foreground",
            )}
          >
            {item.cumplido ? (
              <Check className="size-3.5 shrink-0 text-success" aria-hidden="true" />
            ) : (
              <Circle
                className="size-3 shrink-0 text-muted-foreground/50"
                aria-hidden="true"
              />
            )}
            <span>{item.texto}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function FormularioPasswordPerfil() {
  const cambiarPassword = useCambiarMiPassword();

  const {
    control,
    register,
    handleSubmit,
    reset,
    setError,
    formState: { errors },
  } = useForm<CambiarMiPasswordInput>({
    resolver: zodResolver(cambiarMiPasswordSchema),
    mode: "onTouched",
    defaultValues: {
      passwordActual: "",
      passwordNueva: "",
      confirmarPassword: "",
    },
  });

  const [passwordNueva = "", confirmarPassword = ""] = useWatch({
    control,
    name: ["passwordNueva", "confirmarPassword"],
  });

  async function onSubmit(values: CambiarMiPasswordInput) {
    try {
      await cambiarPassword.mutateAsync(values);
      reset();
      toast.success("Contraseña actualizada correctamente");
    } catch (error) {
      manejarErrorApiPerfil(
        error,
        CAMPOS_PASSWORD,
        setError,
        "No pudimos cambiar tu contraseña. Revisa tu conexión e intenta de nuevo.",
      );
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <KeyRound className="size-4 shrink-0 text-primary" aria-hidden="true" />
          <span>Seguridad y contraseña</span>
        </CardTitle>
        <CardDescription>
          Usa una contraseña de al menos 8 caracteres para mantener tu cuenta protegida.
        </CardDescription>
      </CardHeader>

      <CardContent>
        <form onSubmit={handleSubmit(onSubmit)} noValidate className="flex flex-col gap-5">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <CampoPassword
              id="perfil-pass-actual"
              label="Contraseña actual"
              autoComplete="current-password"
              placeholder="Tu clave actual"
              labelMostrar="Mostrar contraseña actual"
              labelOcultar="Ocultar contraseña actual"
              error={errors.passwordActual?.message}
              {...register("passwordActual")}
            />
            <CampoPassword
              id="perfil-pass-nueva"
              label="Nueva contraseña"
              autoComplete="new-password"
              placeholder="Mínimo 8 caracteres"
              labelMostrar="Mostrar nueva contraseña"
              labelOcultar="Ocultar nueva contraseña"
              error={errors.passwordNueva?.message}
              {...register("passwordNueva")}
            />
            <CampoPassword
              id="perfil-pass-confirm"
              label="Confirmar contraseña"
              autoComplete="new-password"
              placeholder="Repite la nueva clave"
              labelMostrar="Mostrar confirmación"
              labelOcultar="Ocultar confirmación"
              error={errors.confirmarPassword?.message}
              {...register("confirmarPassword")}
            />
          </div>

          <FuerzaPassword nueva={passwordNueva} confirmar={confirmarPassword} />

          <div className="flex justify-end border-t border-border pt-4">
            <Button
              type="submit"
              disabled={cambiarPassword.isPending}
              className="w-full sm:w-auto"
            >
              {cambiarPassword.isPending ? "Actualizando..." : "Actualizar contraseña"}
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}

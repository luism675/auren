"use client";

import { forwardRef, useState, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm, type FieldPath, type FieldValues, type UseFormSetError } from "react-hook-form";
import { AlertTriangle, Archive, KeyRound, Trash2, UserCheck } from "lucide-react";
import {
  actualizarMiPerfilSchema,
  cambiarMiPasswordSchema,
  type ActualizarMiPerfilInput,
  type CambiarMiPasswordInput,
  type UsuarioDto,
} from "../../contracts";
import {
  useActualizarMiPerfil,
  useCambiarMiPassword,
  useEliminarMiCuenta,
} from "../hooks/use-usuarios";
import { ApiError } from "@/shared/presentation/api-client";
import { Button } from "@/shared/presentation/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/shared/presentation/ui/card";
import { Dialog } from "@/shared/presentation/ui/dialog";
import { Input, type InputProps } from "@/shared/presentation/ui/input";
import { Label } from "@/shared/presentation/ui/label";
import { toast } from "@/shared/presentation/ui/toast";
import { cn } from "@/shared/presentation/ui/utils";

const CAMPOS_PERFIL: Record<string, FieldPath<ActualizarMiPerfilInput>> = {
  nombre: "nombre", apellido: "apellido", email: "email", telefono: "telefono",
};

const CAMPOS_PASSWORD: Record<string, FieldPath<CambiarMiPasswordInput>> = {
  passwordActual: "passwordActual", passwordNueva: "passwordNueva", confirmarPassword: "confirmarPassword",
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
    const passActualField = camposMap.passwordActual;
    if (passActualField && error.message.toLowerCase().includes("contraseña actual")) {
      setError(passActualField, { message: error.message });
    }
    toast.error(error.message);
    return;
  }
  toast.error(fallbackMessage);
}

export function FormularioDatosPerfil({ usuario }: { usuario: UsuarioDto }) {
  const router = useRouter();
  const actualizarPerfil = useActualizarMiPerfil();
  const { register, handleSubmit, setError, formState: { errors } } = useForm<ActualizarMiPerfilInput>({
    resolver: zodResolver(actualizarMiPerfilSchema),
    mode: "onTouched",
    defaultValues: {
      nombre: usuario.nombre,
      apellido: usuario.apellido,
      email: usuario.email,
      telefono: usuario.telefono ?? "",
    },
  });

  async function onSubmit(values: ActualizarMiPerfilInput) {
    try {
      await actualizarPerfil.mutateAsync(values);
      toast.success("Perfil actualizado correctamente");
      router.refresh();
    } catch (error) {
      manejarErrorApi(error, CAMPOS_PERFIL, setError, "No pudimos actualizar tu perfil. Revisa tu conexión e intenta de nuevo.");
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <UserCheck className="h-4 w-4 text-primary" aria-hidden="true" />
          <span>Datos personales</span>
        </CardTitle>
        <CardDescription>Actualiza tu nombre, correo electrónico de acceso y número de contacto.</CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-5">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <CampoInput id="perfil-nombre" label="Nombre" placeholder="Ej. Carolina" autoComplete="given-name" error={errors.nombre?.message} {...register("nombre")} />
            <CampoInput id="perfil-apellido" label="Apellido" placeholder="Ej. Mejía Ospina" autoComplete="family-name" error={errors.apellido?.message} {...register("apellido")} />
            <CampoInput id="perfil-email" type="email" inputMode="email" autoComplete="email" label="Correo electrónico" placeholder="Ej. carolina@auren.co" error={errors.email?.message} {...register("email")} />
            <CampoInput id="perfil-telefono" type="tel" inputMode="tel" autoComplete="tel" label="Teléfono (opcional)" placeholder="Ej. 310 667 8912" hint="Se guardan solo los dígitos." error={errors.telefono?.message} {...register("telefono")} />
          </div>
          <div className="flex justify-end border-t border-border pt-4">
            <Button type="submit" disabled={actualizarPerfil.isPending} className="w-full sm:w-auto">
              {actualizarPerfil.isPending ? "Guardando..." : "Guardar cambios"}
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}

export function FormularioPasswordPerfil() {
  const cambiarPassword = useCambiarMiPassword();
  const { register, handleSubmit, reset, setError, formState: { errors } } = useForm<CambiarMiPasswordInput>({
    resolver: zodResolver(cambiarMiPasswordSchema),
    mode: "onTouched",
    defaultValues: { passwordActual: "", passwordNueva: "", confirmarPassword: "" },
  });

  async function onSubmit(values: CambiarMiPasswordInput) {
    try {
      await cambiarPassword.mutateAsync(values);
      reset();
      toast.success("Contraseña actualizada correctamente");
    } catch (error) {
      manejarErrorApi(error, CAMPOS_PASSWORD, setError, "No pudimos cambiar tu contraseña. Revisa tu conexión e intenta de nuevo.");
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <KeyRound className="h-4 w-4 text-primary" aria-hidden="true" />
          <span>Seguridad y contraseña</span>
        </CardTitle>
        <CardDescription>Usa una contraseña de al menos 8 caracteres para mantener tu cuenta protegida.</CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-5">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <CampoInput id="perfil-pass-actual" type="password" autoComplete="current-password" label="Contraseña actual" placeholder="Tu clave actual" error={errors.passwordActual?.message} {...register("passwordActual")} />
            <CampoInput id="perfil-pass-nueva" type="password" autoComplete="new-password" label="Nueva contraseña" placeholder="Mínimo 8 caracteres" error={errors.passwordNueva?.message} {...register("passwordNueva")} />
            <CampoInput id="perfil-pass-confirm" type="password" autoComplete="new-password" label="Confirmar contraseña" placeholder="Repite la nueva clave" error={errors.confirmarPassword?.message} {...register("confirmarPassword")} />
          </div>
          <div className="flex justify-end border-t border-border pt-4">
            <Button type="submit" variant="outline" disabled={cambiarPassword.isPending} className="w-full sm:w-auto">
              {cambiarPassword.isPending ? "Actualizando..." : "Actualizar contraseña"}
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}

export function ZonaEliminarMiCuenta({ usuario }: { usuario: UsuarioDto }) {
  const router = useRouter();
  const eliminarCuenta = useEliminarMiCuenta();
  const [open, setOpen] = useState(false);
  const [modo, setModo] = useState<"soft" | "hard">("soft");

  async function handleConfirmar() {
    const permanente = modo === "hard";
    try {
      await eliminarCuenta.mutateAsync({ permanente });
      toast.success(permanente ? "Tu cuenta fue eliminada permanentemente" : "Tu cuenta fue dada de baja");
      setOpen(false);
      router.push("/iniciar-sesion");
      router.refresh();
    } catch (error) {
      toast.error(error instanceof ApiError ? error.message : "No pudimos eliminar tu cuenta. Revisa tu conexión e intenta de nuevo.");
    }
  }

  return (
    <>
      <Card className="border-destructive/30">
        <CardHeader>
          <CardTitle className="text-destructive">Zona de peligro</CardTitle>
          <CardDescription>Al eliminar o dar de baja tu cuenta se cerrará tu sesión inmediatamente en todos los dispositivos.</CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-xs text-muted-foreground">
            Puedes elegir entre dar de baja conservando tu historial operativo o eliminar tu registro de forma definitiva.
          </p>
          <div className="flex shrink-0 flex-col gap-2 sm:flex-row sm:items-center">
            <Button
              type="button"
              variant="outline"
              onClick={() => {
                setModo("soft");
                setOpen(true);
              }}
              className="w-full sm:w-auto"
            >
              <Archive className="h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
              <span>Dar de baja mi cuenta</span>
            </Button>
            <Button
              type="button"
              variant="destructive"
              onClick={() => {
                setModo("hard");
                setOpen(true);
              }}
              className="w-full sm:w-auto"
            >
              <Trash2 className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>Eliminar mi cuenta</span>
            </Button>
          </div>
        </CardContent>
      </Card>

      <Dialog
        open={open}
        onClose={() => { setModo("soft"); setOpen(false); }}
        size="md"
        title="Eliminar mi cuenta"
        description={`Confirma cómo deseas dar de baja tu cuenta (${usuario.email}).`}
      >
        <div className="space-y-5">
          <div className="grid gap-3" role="radiogroup" aria-label="Tipo de eliminación de cuenta">
            <button
              type="button" role="radio" aria-checked={modo === "soft"} onClick={() => setModo("soft")}
              className={cn("flex cursor-pointer items-start gap-3 rounded-xl border p-3.5 text-left transition-colors", modo === "soft" ? "border-primary bg-surface-subtle/70" : "border-border hover:bg-surface-subtle/40")}
            >
              <Archive className="mt-0.5 h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
              <div className="space-y-1">
                <p className="text-sm font-semibold text-foreground">Deshabilitar temporalmente</p>
                <p className="text-xs leading-relaxed text-muted-foreground">
                  Desactiva tu acceso y oculta la cuenta conservando la trazabilidad histórica de órdenes y clientes.
                </p>
              </div>
            </button>
            <button
              type="button" role="radio" aria-checked={modo === "hard"} onClick={() => setModo("hard")}
              className={cn("flex cursor-pointer items-start gap-3 rounded-xl border p-3.5 text-left transition-colors", modo === "hard" ? "border-destructive bg-destructive-soft/40" : "border-border hover:bg-surface-subtle/40")}
            >
              <Trash2 className="mt-0.5 h-4 w-4 shrink-0 text-destructive" aria-hidden="true" />
              <div className="space-y-1">
                <p className="text-sm font-semibold text-foreground">Eliminar permanentemente</p>
                <p className="text-xs leading-relaxed text-muted-foreground">
                  Borrado físico e irreversible en la base de datos. Úsalo solo si creaste la cuenta por error.
                </p>
              </div>
            </button>
          </div>
          {modo === "hard" ? (
            <div className="flex items-start gap-2.5 rounded-xl border border-destructive/30 bg-destructive-soft/30 p-3 text-xs text-destructive">
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
              <span>Esta acción eliminará tu usuario de la base de datos de forma definitiva.</span>
            </div>
          ) : null}
          <div className="flex flex-col-reverse gap-2.5 sm:flex-row sm:justify-end">
            <Button variant="outline" onClick={() => setOpen(false)} disabled={eliminarCuenta.isPending}>Cancelar</Button>
            <Button variant="destructive" onClick={handleConfirmar} disabled={eliminarCuenta.isPending}>
              {eliminarCuenta.isPending ? "Procesando..." : modo === "hard" ? "Eliminar permanentemente" : "Dar de baja mi cuenta"}
            </Button>
          </div>
        </div>
      </Dialog>
    </>
  );
}

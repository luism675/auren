"use client";

import { forwardRef, useId, useState, type ReactNode } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { zodResolver } from "@hookform/resolvers/zod";
import { AlertCircle, Eye, EyeOff } from "lucide-react";
import { useForm, type FieldPath, type UseFormSetError } from "react-hook-form";
import { registroSchema, type RegistroInput } from "../../contracts";
import { AuthShell } from "../components/auth-shell";
import { useRegistro } from "../hooks/use-usuarios";
import { ApiError } from "@/shared/presentation/api-client";
import { Button } from "@/shared/presentation/ui/button";
import { Input, type InputProps } from "@/shared/presentation/ui/input";
import { Label } from "@/shared/presentation/ui/label";
import { toast } from "@/shared/presentation/ui/toast";
import { cn } from "@/shared/presentation/ui/utils";

const CAMPOS_REGISTRO: Record<string, FieldPath<RegistroInput>> = {
  nombre: "nombre",
  apellido: "apellido",
  email: "email",
  telefono: "telefono",
  password: "password",
  confirmarPassword: "confirmarPassword",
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
      <Input
        ref={ref}
        id={id}
        aria-invalid={Boolean(error)}
        aria-describedby={describedBy(id, Boolean(error), Boolean(hint))}
        {...props}
      />
    </Campo>
  ),
);
CampoInput.displayName = "CampoInput";

interface CampoPasswordProps extends Omit<InputProps, "id" | "type"> {
  id: string; label: string; error?: string; visible: boolean; onToggleVisible: () => void;
}

const CampoPassword = forwardRef<HTMLInputElement, CampoPasswordProps>(
  ({ id, label, error, visible, onToggleVisible, className, ...props }, ref) => (
    <Campo id={id} label={label} error={error}>
      <div className="relative">
        <Input
          ref={ref}
          id={id}
          type={visible ? "text" : "password"}
          aria-invalid={Boolean(error)}
          aria-describedby={describedBy(id, Boolean(error))}
          className={cn("pr-11", className)}
          {...props}
        />
        <button
          type="button"
          onClick={onToggleVisible}
          aria-label={visible ? "Ocultar contraseña" : "Mostrar contraseña"}
          aria-pressed={visible}
          className={cn(
            "absolute top-1/2 right-1.5 flex h-8 w-8 -translate-y-1/2 cursor-pointer items-center justify-center rounded-lg",
            "text-muted-foreground transition-[color,background-color] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)]",
            "hover:bg-surface-subtle hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
          )}
        >
          {visible ? <EyeOff className="h-4 w-4" aria-hidden="true" /> : <Eye className="h-4 w-4" aria-hidden="true" />}
        </button>
      </div>
    </Campo>
  ),
);
CampoPassword.displayName = "CampoPassword";

function mapearErroresRegistro(err: ApiError, setError: UseFormSetError<RegistroInput>) {
  for (const detail of err.details ?? []) {
    const field = CAMPOS_REGISTRO[detail.path];
    if (field) setError(field, { message: detail.message });
  }
  if (err.code === "CONFLICT" && !err.details?.length && err.message.toLowerCase().includes("correo")) {
    setError("email", { message: err.message });
  }
}

export function RegistroPage() {
  const router = useRouter();
  const registroMutation = useRegistro();
  const formId = useId();
  const [mostrarPassword, setMostrarPassword] = useState(false);
  const [mostrarConfirmar, setMostrarConfirmar] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const { register, handleSubmit, setError, formState: { errors } } = useForm<RegistroInput>({
    resolver: zodResolver(registroSchema),
    mode: "onTouched",
    defaultValues: { nombre: "", apellido: "", email: "", telefono: "", password: "", confirmarPassword: "" },
  });

  async function onSubmit(values: RegistroInput) {
    setFormError(null);
    try {
      await registroMutation.mutateAsync(values);
      toast.success("Cuenta creada correctamente");
      router.push("/citas");
      router.refresh();
    } catch (err) {
      if (err instanceof ApiError) {
        mapearErroresRegistro(err, setError);
        setFormError(err.message);
        toast.error(err.message);
        return;
      }
      const fallback = "No pudimos crear tu cuenta. Revisa tu conexión e intenta de nuevo.";
      setFormError(fallback);
      toast.error(fallback);
    }
  }

  return (
    <AuthShell
      title="Crea tu cuenta"
      subtitle="Regístrate para acceder a la agenda, clientes y órdenes del equipo."
      footer={
        <p>
          ¿Ya tienes cuenta?{" "}
          <Link
            href="/iniciar-sesion"
            className="rounded-sm font-medium text-primary underline-offset-4 transition-colors duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            Iniciar sesión
          </Link>
        </p>
      }
    >
      <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
        {formError ? (
          <div
            role="alert"
            className="flex items-start gap-2.5 rounded-xl border border-destructive/25 bg-destructive-soft/70 px-3.5 py-2.5 text-sm text-destructive"
          >
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
            <span className="leading-snug">{formError}</span>
          </div>
        ) : null}

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <CampoInput
            id={`${formId}-nombre`}
            label="Nombre"
            autoComplete="given-name"
            placeholder="Ej. Laura"
            error={errors.nombre?.message}
            {...register("nombre")}
          />
          <CampoInput
            id={`${formId}-apellido`}
            label="Apellido"
            autoComplete="family-name"
            placeholder="Ej. Arango"
            error={errors.apellido?.message}
            {...register("apellido")}
          />
        </div>

        <CampoInput
          id={`${formId}-email`}
          type="email"
          inputMode="email"
          autoComplete="email"
          label="Correo electrónico"
          placeholder="tu.correo@auren.co"
          error={errors.email?.message}
          {...register("email")}
        />

        <CampoInput
          id={`${formId}-telefono`}
          type="tel"
          inputMode="tel"
          autoComplete="tel"
          label="Teléfono (opcional)"
          placeholder="Ej. 301 443 9988"
          hint="Se guardan solo los dígitos."
          error={errors.telefono?.message}
          {...register("telefono")}
        />

        <CampoPassword
          id={`${formId}-password`}
          label="Contraseña"
          autoComplete="new-password"
          placeholder="Mínimo 8 caracteres"
          visible={mostrarPassword}
          onToggleVisible={() => setMostrarPassword((prev) => !prev)}
          error={errors.password?.message}
          {...register("password")}
        />

        <CampoPassword
          id={`${formId}-confirmar-password`}
          label="Confirmar contraseña"
          autoComplete="new-password"
          placeholder="Repite tu contraseña"
          visible={mostrarConfirmar}
          onToggleVisible={() => setMostrarConfirmar((prev) => !prev)}
          error={errors.confirmarPassword?.message}
          {...register("confirmarPassword")}
        />

        <p className="rounded-xl border border-border bg-surface-subtle/60 px-3.5 py-2.5 text-xs leading-relaxed text-muted-foreground">
          Las cuentas nuevas empiezan con el rol <span className="font-medium text-foreground">Asesor</span>. Un administrador puede ajustarlo después.
        </p>

        <Button type="submit" size="lg" disabled={registroMutation.isPending} className="w-full">
          {registroMutation.isPending ? "Creando cuenta..." : "Crear cuenta"}
        </Button>
      </form>
    </AuthShell>
  );
}

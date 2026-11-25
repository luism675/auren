"use client";

import { useId, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { zodResolver } from "@hookform/resolvers/zod";
import { AlertCircle, Eye, EyeOff } from "lucide-react";
import { useForm } from "react-hook-form";
import { loginSchema, type LoginInput } from "../../contracts";
import { AuthShell } from "../components/auth-shell";
import { useLogin, useReactivarCuenta } from "../hooks/use-usuarios";
import { ApiError } from "@/shared/presentation/api-client";
import { Button } from "@/shared/presentation/ui/button";
import { Input } from "@/shared/presentation/ui/input";
import { Label } from "@/shared/presentation/ui/label";
import { toast } from "@/shared/presentation/ui/toast";
import { cn } from "@/shared/presentation/ui/utils";

const CUENTAS_DEMO: ReadonlyArray<{
  rol: string;
  email: string;
  password: string;
}> = [
  { rol: "Admin", email: "carolina.mejia@auren.co", password: "DemoAuren123" },
  { rol: "Asesor", email: "laura.arango@auren.co", password: "DemoAuren123" },
  { rol: "Operario", email: "carlos.ramirez@auren.co", password: "DemoAuren123" },
];

export function LoginPage() {
  const router = useRouter();
  const loginMutation = useLogin();
  const reactivarMutation = useReactivarCuenta();
  const emailId = useId();
  const passwordId = useId();

  const [mostrarPassword, setMostrarPassword] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    setError,
    setValue,
    clearErrors,
    formState: { errors },
  } = useForm<LoginInput>({
    resolver: zodResolver(loginSchema),
    mode: "onTouched",
    defaultValues: { email: "", password: "" },
  });

  function aplicarCuentaDemo(email: string, password: string) {
    setFormError(null);
    clearErrors();
    setValue("email", email, { shouldValidate: true });
    setValue("password", password, { shouldValidate: true });
  }

  async function onSubmit(values: LoginInput) {
    setFormError(null);
    try {
      const res = await loginMutation.mutateAsync(values);
      toast.success(`Bienvenido, ${res.usuario.nombre}`);
      router.push("/citas");
      router.refresh();
    } catch (err) {
      if (err instanceof ApiError) {
        for (const detail of err.details ?? []) {
          if (detail.path === "email" || detail.path === "password") {
            setError(detail.path, { message: detail.message });
          }
        }
        setFormError(err.message);
        toast.error(err.message);
        return;
      }
      const fallback = "No pudimos iniciar sesión. Revisa tu conexión e intenta de nuevo.";
      setFormError(fallback);
      toast.error(fallback);
    }
  }

  return (
    <AuthShell
      title="Ingresa a tu cuenta"
      subtitle="Usa tu correo corporativo y contraseña para entrar al panel."
      footer={
        <p>
          ¿No tienes cuenta?{" "}
          <Link
            href="/registro"
            className="rounded-sm font-medium text-primary underline-offset-4 transition-colors duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            Crear una cuenta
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

        <div className="space-y-1.5">
          <Label htmlFor={emailId}>Correo electrónico</Label>
          <Input
            id={emailId}
            type="email"
            inputMode="email"
            autoComplete="email"
            placeholder="tu.correo@auren.co"
            aria-invalid={Boolean(errors.email)}
            aria-describedby={errors.email ? `${emailId}-error` : undefined}
            {...register("email")}
          />
          {errors.email?.message ? (
            <p id={`${emailId}-error`} role="alert" className="text-xs text-destructive">
              {errors.email.message}
            </p>
          ) : null}
        </div>

        <div className="space-y-1.5">
          <Label htmlFor={passwordId}>Contraseña</Label>
          <div className="relative">
            <Input
              id={passwordId}
              type={mostrarPassword ? "text" : "password"}
              autoComplete="current-password"
              placeholder="Ingresa tu contraseña"
              aria-invalid={Boolean(errors.password)}
              aria-describedby={errors.password ? `${passwordId}-error` : undefined}
              className="pr-11"
              {...register("password")}
            />
            <button
              type="button"
              onClick={() => setMostrarPassword((prev) => !prev)}
              aria-label={mostrarPassword ? "Ocultar contraseña" : "Mostrar contraseña"}
              aria-pressed={mostrarPassword}
              className={cn(
                "absolute top-1/2 right-1.5 flex h-8 w-8 -translate-y-1/2 cursor-pointer items-center justify-center rounded-lg",
                "text-muted-foreground transition-[color,background-color] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)]",
                "hover:bg-surface-subtle hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
              )}
            >
              {mostrarPassword ? (
                <EyeOff className="h-4 w-4" aria-hidden="true" />
              ) : (
                <Eye className="h-4 w-4" aria-hidden="true" />
              )}
            </button>
          </div>
          {errors.password?.message ? (
            <p id={`${passwordId}-error`} role="alert" className="text-xs text-destructive">
              {errors.password.message}
            </p>
          ) : null}
        </div>

        <Button type="submit" size="lg" disabled={loginMutation.isPending} className="w-full">
          {loginMutation.isPending ? "Ingresando..." : "Iniciar sesión"}
        </Button>

        <Button
          type="button"
          variant="ghost"
          size="sm"
          disabled={loginMutation.isPending}
          onClick={handleSubmit((values) => {
            reactivarMutation.mutate(values, {
              onSuccess: () => {
                toast.success("Cuenta reactivada correctamente");
                router.push("/resumen");
                router.refresh();
              },
              onError: (err) => {
                toast.error(
                  err instanceof Error ? err.message : "No pudimos reactivar tu cuenta",
                );
              },
            });
          })}
          className="w-full text-xs text-muted-foreground hover:text-foreground"
        >
          ¿Deshabilitaste tu cuenta temporalmente? Reactivarla con estas credenciales
        </Button>
      </form>

      <div className="mt-5 rounded-xl border border-border bg-surface-subtle/60 p-3.5">
        <p className="text-xs font-medium text-muted-foreground">Acceso rápido de demostración</p>
        <div className="mt-2.5 grid grid-cols-3 gap-2">
          {CUENTAS_DEMO.map((cuenta) => (
            <Button
              key={cuenta.rol}
              type="button"
              variant="outline"
              size="sm"
              disabled={loginMutation.isPending}
              onClick={() => aplicarCuentaDemo(cuenta.email, cuenta.password)}
              className="w-full"
            >
              {cuenta.rol}
            </Button>
          ))}
        </div>
      </div>
    </AuthShell>
  );
}

"use client";

import { forwardRef, useState, type ReactNode } from "react";
import { Eye, EyeOff } from "lucide-react";
import type { FieldPath, FieldValues, UseFormSetError } from "react-hook-form";
import { ApiError } from "@/shared/presentation/api-client";
import { Input, type InputProps } from "@/shared/presentation/ui/input";
import { Label } from "@/shared/presentation/ui/label";
import { toast } from "@/shared/presentation/ui/toast";
import { cn } from "@/shared/presentation/ui/utils";

export function describedBy(
  id: string,
  hasError: boolean,
  hasHint = false,
): string | undefined {
  if (!hasHint && !hasError) return undefined;
  return [hasHint ? `${id}-hint` : "", hasError ? `${id}-error` : ""]
    .filter(Boolean)
    .join(" ");
}

export function Campo({
  id,
  label,
  error,
  hint,
  children,
}: {
  id: string;
  label: string;
  error?: string;
  hint?: string;
  children: ReactNode;
}) {
  return (
    <div className="flex flex-col gap-1.5">
      <Label htmlFor={id}>{label}</Label>
      {children}
      {hint ? (
        <p id={`${id}-hint`} className="text-xs text-muted-foreground">
          {hint}
        </p>
      ) : null}
      {error ? (
        <p id={`${id}-error`} role="alert" className="text-xs text-destructive">
          {error}
        </p>
      ) : null}
    </div>
  );
}

export interface CampoInputProps extends Omit<InputProps, "id"> {
  id: string;
  label: string;
  error?: string;
  hint?: string;
}

export const CampoInput = forwardRef<HTMLInputElement, CampoInputProps>(
  ({ id, label, error, hint, className, ...props }, ref) => (
    <Campo id={id} label={label} error={error} hint={hint}>
      <Input
        ref={ref}
        id={id}
        aria-invalid={Boolean(error)}
        aria-describedby={describedBy(id, Boolean(error), Boolean(hint))}
        className={cn("text-base sm:text-sm", className)}
        {...props}
      />
    </Campo>
  ),
);
CampoInput.displayName = "CampoInput";

export interface CampoPasswordProps extends Omit<CampoInputProps, "type"> {
  labelMostrar: string;
  labelOcultar: string;
}

export const CampoPassword = forwardRef<HTMLInputElement, CampoPasswordProps>(
  ({ id, label, error, hint, labelMostrar, labelOcultar, className, ...props }, ref) => {
    const [visible, setVisible] = useState(false);

    return (
      <Campo id={id} label={label} error={error} hint={hint}>
        <div className="relative">
          <Input
            ref={ref}
            id={id}
            type={visible ? "text" : "password"}
            aria-invalid={Boolean(error)}
            aria-describedby={describedBy(id, Boolean(error), Boolean(hint))}
            className={cn("pr-11 text-base sm:text-sm", className)}
            {...props}
          />
          <button
            type="button"
            onClick={() => setVisible((prev) => !prev)}
            aria-label={visible ? labelOcultar : labelMostrar}
            aria-pressed={visible}
            className={cn(
              "absolute top-1/2 right-1.5 flex size-8 -translate-y-1/2 cursor-pointer items-center justify-center rounded-lg",
              "text-muted-foreground select-none touch-manipulation",
              "transition-[transform,color,background-color] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)]",
              "active:scale-[0.94] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
              "[@media(hover:hover)_and_(pointer:fine)]:hover:bg-surface-subtle [@media(hover:hover)_and_(pointer:fine)]:hover:text-foreground",
            )}
          >
            {visible ? (
              <EyeOff className="size-4" aria-hidden="true" />
            ) : (
              <Eye className="size-4" aria-hidden="true" />
            )}
          </button>
        </div>
      </Campo>
    );
  },
);
CampoPassword.displayName = "CampoPassword";

export function manejarErrorApiPerfil<T extends FieldValues>(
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
    if (
      emailField &&
      error.code === "CONFLICT" &&
      !error.details?.length &&
      error.message.toLowerCase().includes("correo")
    ) {
      setError(emailField, { message: error.message });
    }
    const passActualField = camposMap.passwordActual;
    if (
      passActualField &&
      error.message.toLowerCase().includes("contraseña actual")
    ) {
      setError(passActualField, { message: error.message });
    }
    toast.error(error.message);
    return;
  }
  toast.error(fallbackMessage);
}

"use client";

import { forwardRef, type ReactNode } from "react";
import { Input, type InputProps } from "@/shared/presentation/ui/input";
import { Label } from "@/shared/presentation/ui/label";
import { cn } from "@/shared/presentation/ui/utils";

export function describedBy(id: string, hasError: boolean, hasHint = false): string | undefined {
  if (!hasHint && !hasError) return undefined;
  return [hasHint ? `${id}-hint` : "", hasError ? `${id}-error` : ""].filter(Boolean).join(" ");
}

export function Campo({
  id,
  label,
  error,
  hint,
  className,
  children,
}: {
  id: string;
  label: string;
  error?: string;
  hint?: string;
  className?: string;
  children: ReactNode;
}) {
  return (
    <div className={cn("space-y-1.5", className)}>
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

interface CampoInputProps extends Omit<InputProps, "id"> {
  id: string;
  label: string;
  error?: string;
  hint?: string;
  containerClassName?: string;
}

export const CampoInput = forwardRef<HTMLInputElement, CampoInputProps>(
  ({ id, label, error, hint, containerClassName, ...props }, ref) => (
    <Campo id={id} label={label} error={error} hint={hint} className={containerClassName}>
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

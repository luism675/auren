"use client";

import { createContext, use, type HTMLAttributes } from "react";
import { Label, type LabelProps } from "@/shared/presentation/ui/label";
import { cn } from "@/shared/presentation/ui/utils";

interface FieldContextValue {
  id?: string;
  invalid: boolean;
  disabled: boolean;
}

const FieldContext = createContext<FieldContextValue>({
  invalid: false,
  disabled: false,
});

export function FieldGroup({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return <div className={cn("flex min-w-0 flex-col gap-4", className)} {...props} />;
}

export function Field({
  id,
  orientation = "vertical",
  invalid = false,
  disabled = false,
  className,
  children,
  ...props
}: HTMLAttributes<HTMLDivElement> & {
  orientation?: "vertical" | "horizontal";
  invalid?: boolean;
  disabled?: boolean;
}) {
  return (
    <FieldContext value={{ id, invalid, disabled }}>
      <div
        data-invalid={invalid ? "" : undefined}
        data-disabled={disabled ? "" : undefined}
        className={cn(
          "group/field flex min-w-0",
          orientation === "horizontal"
            ? "flex-row items-center justify-between gap-4"
            : "flex-col gap-1.5",
          className,
        )}
        {...props}
      >
        {children}
      </div>
    </FieldContext>
  );
}

export function FieldLabel({ className, htmlFor, ...props }: LabelProps) {
  const ctx = use(FieldContext);
  return (
    <Label
      htmlFor={htmlFor ?? ctx.id}
      className={cn(
        "group-data-[invalid]/field:text-destructive group-data-[disabled]/field:opacity-60",
        className,
      )}
      {...props}
    />
  );
}

export function FieldDescription({
  className,
  id,
  ...props
}: HTMLAttributes<HTMLParagraphElement>) {
  const ctx = use(FieldContext);
  return (
    <p
      id={id ?? (ctx.id ? `${ctx.id}-hint` : undefined)}
      className={cn("max-w-[75ch] text-xs leading-relaxed text-muted-foreground", className)}
      {...props}
    />
  );
}

export function FieldError({
  children,
  className,
  id,
  ...props
}: HTMLAttributes<HTMLParagraphElement>) {
  const ctx = use(FieldContext);
  if (!children) return null;
  return (
    <p
      id={id ?? (ctx.id ? `${ctx.id}-error` : undefined)}
      role="alert"
      className={cn("text-xs font-medium text-destructive", className)}
      {...props}
    >
      {children}
    </p>
  );
}

export function buildFieldDescribedBy(
  id: string,
  hasError: boolean,
  hasHint = false,
): string | undefined {
  if (!hasError && !hasHint) return undefined;
  return [hasHint ? `${id}-hint` : "", hasError ? `${id}-error` : ""].filter(Boolean).join(" ");
}

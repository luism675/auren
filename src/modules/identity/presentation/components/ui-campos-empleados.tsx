"use client";

import {
  createContext,
  use,
  useState,
  type FieldsetHTMLAttributes,
  type HTMLAttributes,
  type InputHTMLAttributes,
  type Ref,
} from "react";
import { Eye, EyeOff } from "lucide-react";
import { Input } from "@/shared/presentation/ui/input";
import { Label, type LabelProps } from "@/shared/presentation/ui/label";
import { cn } from "@/shared/presentation/ui/utils";
import {
  ActionButton,
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from "./ui-primitivos-empleados";

interface FieldContextValue {
  id?: string;
  invalid: boolean;
  disabled: boolean;
}

const FieldContext = createContext<FieldContextValue>({
  invalid: false,
  disabled: false,
});

export function FieldSet({
  className,
  ...props
}: FieldsetHTMLAttributes<HTMLFieldSetElement>) {
  return (
    <fieldset
      className={cn("flex min-w-0 flex-col gap-3 border-0 p-0", className)}
      {...props}
    />
  );
}

export function FieldLegend({
  variant = "legend",
  className,
  ...props
}: HTMLAttributes<HTMLLegendElement> & {
  variant?: "legend" | "label";
}) {
  return (
    <legend
      className={cn(
        variant === "label"
          ? "text-sm font-medium text-foreground"
          : "text-base font-semibold tracking-[-0.01em] text-foreground",
        className,
      )}
      {...props}
    />
  );
}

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
            ? "flex-col gap-2 sm:flex-row sm:items-center sm:justify-between sm:gap-4"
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

interface CampoTextoEmpleadoProps extends Omit<InputHTMLAttributes<HTMLInputElement>, "id"> {
  id: string;
  label: string;
  error?: string;
  hint?: string;
  ref?: Ref<HTMLInputElement>;
}

export function CampoTextoEmpleado({
  id,
  label,
  error,
  hint,
  className,
  disabled,
  ref,
  ...props
}: CampoTextoEmpleadoProps) {
  return (
    <Field id={id} invalid={Boolean(error)} disabled={Boolean(disabled)}>
      <FieldLabel>{label}</FieldLabel>
      <Input
        ref={ref}
        id={id}
        disabled={disabled}
        aria-invalid={Boolean(error)}
        aria-describedby={buildFieldDescribedBy(id, Boolean(error), Boolean(hint))}
        className={cn("text-base sm:text-sm", className)}
        {...props}
      />
      {hint ? <FieldDescription>{hint}</FieldDescription> : null}
      <FieldError>{error}</FieldError>
    </Field>
  );
}

interface CampoPasswordEmpleadoProps
  extends Omit<InputHTMLAttributes<HTMLInputElement>, "id" | "type"> {
  id: string;
  label: string;
  error?: string;
  hint?: string;
  labelMostrar?: string;
  labelOcultar?: string;
  ref?: Ref<HTMLInputElement>;
}

export function CampoPasswordEmpleado({
  id,
  label,
  error,
  hint,
  labelMostrar = "Mostrar contraseña",
  labelOcultar = "Ocultar contraseña",
  className,
  disabled,
  ref,
  ...props
}: CampoPasswordEmpleadoProps) {
  const [visible, setVisible] = useState(false);

  return (
    <Field id={id} invalid={Boolean(error)} disabled={Boolean(disabled)}>
      <FieldLabel>{label}</FieldLabel>
      <InputGroup>
        <InputGroupInput
          ref={ref}
          id={id}
          type={visible ? "text" : "password"}
          disabled={disabled}
          aria-invalid={Boolean(error)}
          aria-describedby={buildFieldDescribedBy(id, Boolean(error), Boolean(hint))}
          className={className}
          {...props}
        />
        <InputGroupAddon>
          <ActionButton
            type="button"
            variant="ghost"
            size="icon"
            disabled={disabled}
            onClick={() => setVisible((prev) => !prev)}
            aria-label={visible ? labelOcultar : labelMostrar}
            aria-pressed={visible}
            className="size-8 rounded-lg text-muted-foreground"
          >
            {visible ? <EyeOff aria-hidden="true" /> : <Eye aria-hidden="true" />}
          </ActionButton>
        </InputGroupAddon>
      </InputGroup>
      {hint ? <FieldDescription>{hint}</FieldDescription> : null}
      <FieldError>{error}</FieldError>
    </Field>
  );
}

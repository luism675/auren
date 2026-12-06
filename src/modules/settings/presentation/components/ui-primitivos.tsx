"use client";

import type { ComponentProps, ReactNode } from "react";
import { Loader2 } from "lucide-react";
import { Button, type ButtonProps } from "@/shared/presentation/ui/button";
import { cn } from "@/shared/presentation/ui/utils";

export {
  Field,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
  FieldLegend,
  FieldSet,
} from "./ui-campos";

export function ActionButton({ className, size, ...props }: ButtonProps) {
  return (
    <Button
      size={size}
      className={cn(
        size === "sm"
          ? "[&_svg:not([class*='size-'])]:size-3.5 [&_svg]:shrink-0"
          : "[&_svg:not([class*='size-'])]:size-4 [&_svg]:shrink-0",
        className,
      )}
      {...props}
    />
  );
}

export function Spinner({ className, ...props }: ComponentProps<typeof Loader2>) {
  return (
    <Loader2
      aria-hidden="true"
      className={cn("animate-spin motion-reduce:animate-none", className)}
      {...props}
    />
  );
}

export function CardFooter({
  className,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn(
        "flex flex-col gap-3 border-t border-border px-5 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6",
        className,
      )}
      {...props}
    />
  );
}

export function Separator({
  orientation = "horizontal",
  className,
  ...props
}: React.HTMLAttributes<HTMLDivElement> & {
  orientation?: "horizontal" | "vertical";
}) {
  return (
    <div
      role="separator"
      aria-orientation={orientation}
      className={cn(
        "shrink-0 bg-border",
        orientation === "horizontal" ? "h-px w-full" : "h-full w-px",
        className,
      )}
      {...props}
    />
  );
}

export function Alert({
  variant = "neutral",
  className,
  children,
  ...props
}: React.HTMLAttributes<HTMLDivElement> & {
  variant?: "neutral" | "warning" | "destructive";
}) {
  const variantClasses =
    variant === "destructive"
      ? "border-destructive/30 bg-destructive-soft/55 text-foreground [&>svg]:text-destructive"
      : variant === "warning"
        ? "border-warning/30 bg-warning-soft/50 text-foreground [&>svg]:text-warning"
        : "border-border bg-surface-subtle/50 text-foreground [&>svg]:text-primary";

  return (
    <div
      role={variant === "destructive" ? "alert" : "note"}
      className={cn(
        "grid grid-cols-[auto_minmax(0,1fr)] items-start gap-x-3 gap-y-1 rounded-xl border px-3.5 py-3 text-xs leading-relaxed [&>svg]:mt-0.5 [&>svg]:size-4 [&>svg]:shrink-0",
        variantClasses,
        className,
      )}
      {...props}
    >
      {children}
    </div>
  );
}

export function AlertTitle({
  className,
  ...props
}: React.HTMLAttributes<HTMLParagraphElement>) {
  return (
    <p
      className={cn("col-start-2 font-semibold tracking-[-0.01em] text-foreground", className)}
      {...props}
    />
  );
}

export function AlertDescription({
  className,
  ...props
}: React.HTMLAttributes<HTMLParagraphElement>) {
  return (
    <p
      className={cn("col-start-2 max-w-[75ch] text-muted-foreground", className)}
      {...props}
    />
  );
}

export function InputGroup({
  className,
  children,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn(
        "flex h-10 w-full min-w-0 items-center overflow-hidden rounded-xl border border-input bg-card text-foreground",
        "transition-[border-color,box-shadow] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)]",
        "focus-within:border-primary focus-within:ring-2 focus-within:ring-ring",
        "has-[[aria-invalid=true]]:border-destructive has-[[aria-invalid=true]]:focus-within:ring-destructive",
        "has-[:disabled]:cursor-not-allowed has-[:disabled]:opacity-50",
        className,
      )}
      {...props}
    >
      {children}
    </div>
  );
}

export function InputGroupInput({
  className,
  ref,
  ...props
}: React.InputHTMLAttributes<HTMLInputElement> & {
  ref?: React.Ref<HTMLInputElement>;
}) {
  return (
    <input
      ref={ref}
      className={cn(
        "h-full min-w-0 flex-1 bg-transparent px-3.5 py-2 text-base text-foreground placeholder:text-muted-foreground focus:outline-none sm:text-sm",
        className,
      )}
      {...props}
    />
  );
}

export function InputGroupAddon({
  align = "inline-end",
  className,
  children,
}: {
  align?: "inline-start" | "inline-end";
  className?: string;
  children: ReactNode;
}) {
  return (
    <div
      className={cn(
        "flex shrink-0 items-center gap-1 text-xs text-muted-foreground",
        align === "inline-start" ? "pl-3" : "pr-2",
        className,
      )}
    >
      {children}
    </div>
  );
}

export function InputGroupText({
  className,
  ...props
}: React.HTMLAttributes<HTMLSpanElement>) {
  return (
    <span
      className={cn("px-1.5 text-xs font-medium text-muted-foreground select-none", className)}
      {...props}
    />
  );
}

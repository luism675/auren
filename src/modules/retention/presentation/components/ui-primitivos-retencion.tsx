"use client";

import type { ComponentProps, HTMLAttributes, InputHTMLAttributes, ReactNode, Ref } from "react";
import { Loader2 } from "lucide-react";
import { Button, type ButtonProps } from "@/shared/presentation/ui/button";
import { cn } from "@/shared/presentation/ui/utils";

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

export function Separator({
  orientation = "horizontal",
  className,
  ...props
}: HTMLAttributes<HTMLDivElement> & {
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
}: HTMLAttributes<HTMLDivElement> & {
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

export function AlertTitle({ className, ...props }: HTMLAttributes<HTMLParagraphElement>) {
  return (
    <p
      className={cn("col-start-2 font-semibold tracking-[-0.01em] text-foreground", className)}
      {...props}
    />
  );
}

export function AlertDescription({ className, ...props }: HTMLAttributes<HTMLParagraphElement>) {
  return (
    <p
      className={cn("col-start-2 max-w-[75ch] text-muted-foreground", className)}
      {...props}
    />
  );
}

export function InputGroup({ className, children, ...props }: HTMLAttributes<HTMLDivElement>) {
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
}: InputHTMLAttributes<HTMLInputElement> & {
  ref?: Ref<HTMLInputElement>;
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
        "flex shrink-0 items-center gap-1 text-xs text-muted-foreground [&_svg:not([class*='size-'])]:size-4 [&_svg]:shrink-0",
        align === "inline-start" ? "pl-3" : "pr-1.5",
        className,
      )}
    >
      {children}
    </div>
  );
}

export function Empty({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn(
        "flex flex-col items-center justify-center gap-5 rounded-2xl border border-dashed border-border bg-card px-6 py-12 text-center",
        className,
      )}
      {...props}
    />
  );
}

export function EmptyHeader({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return <div className={cn("flex flex-col items-center gap-2", className)} {...props} />;
}

export function EmptyMedia({
  variant = "icon",
  className,
  ...props
}: HTMLAttributes<HTMLDivElement> & {
  variant?: "default" | "icon";
}) {
  return (
    <div
      className={cn(
        "mb-1 flex shrink-0 items-center justify-center",
        variant === "icon" &&
          "size-11 rounded-full bg-surface-subtle text-muted-foreground [&_svg:not([class*='size-'])]:size-5",
        className,
      )}
      {...props}
    />
  );
}

export function EmptyTitle({ className, ...props }: HTMLAttributes<HTMLHeadingElement>) {
  return (
    <h3
      className={cn("text-base font-semibold tracking-[-0.01em] text-foreground", className)}
      {...props}
    />
  );
}

export function EmptyDescription({ className, ...props }: HTMLAttributes<HTMLParagraphElement>) {
  return (
    <p
      className={cn("max-w-sm text-sm leading-relaxed text-muted-foreground", className)}
      {...props}
    />
  );
}

export function EmptyContent({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return <div className={cn("flex items-center justify-center gap-2", className)} {...props} />;
}

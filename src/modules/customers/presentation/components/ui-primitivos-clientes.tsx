"use client";

import type { ComponentProps, ReactNode } from "react";
import { Loader2 } from "lucide-react";
import type { VariantProps } from "class-variance-authority";
import { Button, buttonVariants } from "@/shared/presentation/ui/button";
import { Input } from "@/shared/presentation/ui/input";
import { cn } from "@/shared/presentation/ui/utils";

type ActionButtonProps = ComponentProps<"button"> &
  VariantProps<typeof buttonVariants>;

export function ActionButton({
  className,
  size,
  ...props
}: ActionButtonProps) {
  return (
    <Button
      size={size}
      className={cn(
        "[&_svg]:pointer-events-none [&_svg]:shrink-0",
        size === "sm"
          ? "[&_svg:not([class*='size-'])]:size-3.5"
          : "[&_svg:not([class*='size-'])]:size-4",
        className
      )}
      {...props}
    />
  );
}

export function Spinner({
  className,
  ...props
}: ComponentProps<typeof Loader2>) {
  return (
    <Loader2
      aria-hidden="true"
      className={cn("size-4 animate-spin", className)}
      {...props}
    />
  );
}

export function Separator({
  orientation = "horizontal",
  className,
  ...props
}: ComponentProps<"div"> & { orientation?: "horizontal" | "vertical" }) {
  return (
    <div
      role="separator"
      aria-orientation={orientation}
      className={cn(
        "shrink-0 bg-border",
        orientation === "horizontal" ? "h-px w-full" : "h-full w-px",
        className
      )}
      {...props}
    />
  );
}

export function Alert({
  variant = "default",
  className,
  ...props
}: ComponentProps<"div"> & { variant?: "default" | "destructive" }) {
  return (
    <div
      role="alert"
      className={cn(
        "relative grid w-full grid-cols-[0_1fr] items-start gap-y-0.5 rounded-lg border px-4 py-3 text-sm has-[>svg]:grid-cols-[calc(var(--spacing)*4)_1fr] has-[>svg]:gap-x-3 [&>svg]:size-4 [&>svg]:translate-y-0.5",
        variant === "destructive"
          ? "border-destructive/30 bg-destructive/5 text-destructive [&>svg]:text-destructive"
          : "border-border bg-card text-foreground [&>svg]:text-foreground",
        className
      )}
      {...props}
    />
  );
}

export function AlertTitle({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      className={cn(
        "col-start-2 line-clamp-1 min-h-4 font-medium tracking-tight",
        className
      )}
      {...props}
    />
  );
}

export function AlertDescription({
  className,
  ...props
}: ComponentProps<"div">) {
  return (
    <div
      className={cn(
        "col-start-2 grid justify-items-start gap-1 text-sm text-muted-foreground [&_p]:leading-relaxed",
        className
      )}
      {...props}
    />
  );
}

export function InputGroup({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      className={cn(
        "relative flex w-full items-center rounded-md border border-input bg-card shadow-2xs transition-colors focus-within:border-ring focus-within:ring-2 focus-within:ring-ring/20",
        className
      )}
      {...props}
    />
  );
}

export function InputGroupAddon({
  align = "inline-start",
  className,
  ...props
}: ComponentProps<"div"> & { align?: "inline-start" | "inline-end" }) {
  return (
    <div
      className={cn(
        "flex shrink-0 items-center text-muted-foreground [&>svg]:size-4",
        align === "inline-start" ? "pl-3" : "pr-3",
        className
      )}
      {...props}
    />
  );
}

export function InputGroupInput({
  className,
  ...props
}: ComponentProps<typeof Input>) {
  return (
    <Input
      className={cn(
        "border-0 bg-transparent shadow-none focus-visible:ring-0 focus-visible:ring-offset-0",
        className
      )}
      {...props}
    />
  );
}

export function Empty({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      className={cn(
        "flex min-w-0 flex-1 flex-col items-center justify-center gap-5 rounded-xl border border-dashed border-border bg-card/50 px-6 py-12 text-center text-balance",
        className
      )}
      {...props}
    />
  );
}

export function EmptyHeader({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      className={cn("flex max-w-sm flex-col items-center gap-2", className)}
      {...props}
    />
  );
}

export function EmptyMedia({
  variant = "icon",
  className,
  children,
  ...props
}: ComponentProps<"div"> & {
  variant?: "default" | "icon";
  children?: ReactNode;
}) {
  return (
    <div
      className={cn(
        "mb-1 flex shrink-0 items-center justify-center [&_svg]:pointer-events-none [&_svg]:shrink-0",
        variant === "icon" &&
          "size-11 rounded-lg bg-muted text-muted-foreground [&_svg:not([class*='size-'])]:size-5",
        className
      )}
      {...props}
    >
      {children}
    </div>
  );
}

export function EmptyTitle({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      className={cn("text-base font-medium tracking-tight text-foreground", className)}
      {...props}
    />
  );
}

export function EmptyDescription({ className, ...props }: ComponentProps<"p">) {
  return (
    <p
      className={cn("text-sm leading-relaxed text-muted-foreground", className)}
      {...props}
    />
  );
}

export function EmptyContent({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      className={cn(
        "flex w-full max-w-sm flex-wrap items-center justify-center gap-2.5 text-sm",
        className
      )}
      {...props}
    />
  );
}

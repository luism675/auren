"use client";

import type { ComponentProps, HTMLAttributes, ReactNode } from "react";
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

export function CardHeaderBar({
  className,
  children,
  ...props
}: HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn(
        "flex flex-col gap-3 border-b border-border p-5 pb-4 sm:p-6 sm:pb-4",
        className,
      )}
      {...props}
    >
      {children}
    </div>
  );
}

export function CardHeaderRow({
  className,
  children,
  ...props
}: HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn("flex flex-wrap items-start justify-between gap-3", className)}
      {...props}
    >
      {children}
    </div>
  );
}

export function CardTitleGroup({
  className,
  children,
  ...props
}: HTMLAttributes<HTMLDivElement>) {
  return (
    <div className={cn("flex min-w-0 flex-1 flex-col gap-1", className)} {...props}>
      {children}
    </div>
  );
}

export function CardAction({
  className,
  children,
  ...props
}: HTMLAttributes<HTMLDivElement>) {
  return (
    <div className={cn("flex shrink-0 items-center gap-2", className)} {...props}>
      {children}
    </div>
  );
}

export function CardFooter({
  className,
  children,
  ...props
}: HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn(
        "flex flex-wrap items-center justify-between gap-2 border-t border-border bg-surface-subtle/35 px-5 py-3 text-xs text-muted-foreground sm:px-6",
        className,
      )}
      {...props}
    >
      {children}
    </div>
  );
}

function MetricaStripRoot({
  className,
  children,
}: {
  className?: string;
  children: ReactNode;
}) {
  return (
    <div className="shrink-0 overflow-hidden rounded-2xl border border-border bg-card text-card-foreground shadow-card">
      <dl
        className={cn(
          "grid grid-cols-1 gap-px bg-border sm:grid-cols-2 xl:grid-cols-4",
          className,
        )}
      >
        {children}
      </dl>
    </div>
  );
}

function MetricaStripItem({
  className,
  children,
}: {
  className?: string;
  children: ReactNode;
}) {
  return (
    <div
      className={cn(
        "flex min-w-0 flex-col justify-between gap-2 bg-card px-5 py-4",
        className,
      )}
    >
      {children}
    </div>
  );
}

function MetricaStripLabel({
  className,
  children,
}: {
  className?: string;
  children: ReactNode;
}) {
  return (
    <dt className={cn("text-xs font-medium text-muted-foreground", className)}>
      {children}
    </dt>
  );
}

function MetricaStripBody({
  className,
  children,
}: {
  className?: string;
  children: ReactNode;
}) {
  return <dd className={cn("flex flex-col gap-1", className)}>{children}</dd>;
}

function MetricaStripValue({
  className,
  children,
}: {
  className?: string;
  children: ReactNode;
}) {
  return (
    <span
      className={cn(
        "text-xl font-semibold tracking-[-0.02em] text-foreground tabular-nums sm:text-2xl",
        className,
      )}
    >
      {children}
    </span>
  );
}

function MetricaStripDetail({
  className,
  children,
}: {
  className?: string;
  children: ReactNode;
}) {
  return (
    <span className={cn("text-xs text-muted-foreground tabular-nums", className)}>
      {children}
    </span>
  );
}

export const MetricaStrip = {
  Root: MetricaStripRoot,
  Item: MetricaStripItem,
  Label: MetricaStripLabel,
  Body: MetricaStripBody,
  Value: MetricaStripValue,
  Detail: MetricaStripDetail,
};

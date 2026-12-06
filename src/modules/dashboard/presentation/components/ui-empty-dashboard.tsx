"use client";

import type { HTMLAttributes } from "react";
import { cn } from "@/shared/presentation/ui/utils";

export function Empty({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn(
        "flex flex-col items-center justify-center gap-4 rounded-xl border border-dashed border-border bg-surface-subtle/30 px-6 py-10 text-center",
        className,
      )}
      {...props}
    />
  );
}

export function EmptyHeader({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return <div className={cn("flex flex-col items-center gap-2", className)} {...props} />;
}

const MEDIA_VARIANTES = {
  default: "",
  icon: "size-10 rounded-full bg-surface-subtle text-muted-foreground [&_svg:not([class*='size-'])]:size-5",
  success:
    "size-10 rounded-full bg-success-soft text-success [&_svg:not([class*='size-'])]:size-5",
} as const;

export function EmptyMedia({
  variant = "icon",
  className,
  ...props
}: HTMLAttributes<HTMLDivElement> & {
  variant?: keyof typeof MEDIA_VARIANTES;
}) {
  return (
    <div
      className={cn(
        "mb-0.5 flex shrink-0 items-center justify-center",
        MEDIA_VARIANTES[variant],
        className,
      )}
      {...props}
    />
  );
}

export function EmptyTitle({ className, ...props }: HTMLAttributes<HTMLHeadingElement>) {
  return (
    <h3
      className={cn("text-sm font-semibold tracking-[-0.01em] text-foreground", className)}
      {...props}
    />
  );
}

export function EmptyDescription({ className, ...props }: HTMLAttributes<HTMLParagraphElement>) {
  return (
    <p
      className={cn("max-w-sm text-xs leading-relaxed text-muted-foreground", className)}
      {...props}
    />
  );
}

export function EmptyContent({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return <div className={cn("flex items-center justify-center gap-2", className)} {...props} />;
}

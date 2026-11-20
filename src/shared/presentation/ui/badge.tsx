import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "./utils";

const badgeVariants = cva(
  "inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium whitespace-nowrap",
  {
    variants: {
      variant: {
        neutral: "bg-surface-subtle text-foreground",
        info: "bg-info-soft text-info",
        warning: "bg-warning-soft text-warning",
        success: "bg-success-soft text-success",
        destructive: "bg-destructive-soft text-destructive",
        reprogrammed: "bg-reprogrammed-soft text-reprogrammed",
      },
    },
    defaultVariants: {
      variant: "neutral",
    },
  },
);

const DOT_COLOR: Record<NonNullable<VariantProps<typeof badgeVariants>["variant"]>, string> = {
  neutral: "bg-muted-foreground",
  info: "bg-info",
  warning: "bg-warning",
  success: "bg-success",
  destructive: "bg-destructive",
  reprogrammed: "bg-reprogrammed",
};

export interface BadgeProps
  extends React.HTMLAttributes<HTMLSpanElement>,
    VariantProps<typeof badgeVariants> {
  dot?: boolean;
}

export function Badge({ className, variant = "neutral", dot = false, children, ...props }: BadgeProps) {
  const safeVariant = variant ?? "neutral";
  return (
    <span className={cn(badgeVariants({ variant: safeVariant }), className)} {...props}>
      {dot ? <span className={cn("h-1.5 w-1.5 rounded-full shrink-0", DOT_COLOR[safeVariant])} aria-hidden="true" /> : null}
      {children}
    </span>
  );
}

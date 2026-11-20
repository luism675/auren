import * as React from "react";
import { cn } from "./utils";

export interface SkeletonProps extends React.HTMLAttributes<HTMLDivElement> {
  shape?: "rect" | "pill" | "circle";
}

const SHAPE_CLASSES: Record<NonNullable<SkeletonProps["shape"]>, string> = {
  rect: "rounded-xl",
  pill: "rounded-full",
  circle: "rounded-full",
};

export function Skeleton({ className, shape = "rect", ...props }: SkeletonProps) {
  return (
    <div
      className={cn("skeleton-shimmer", SHAPE_CLASSES[shape], className)}
      aria-hidden="true"
      {...props}
    />
  );
}

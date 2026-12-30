"use client";

import type { ComponentProps, ReactNode } from "react";
import { createContext, use } from "react";
import { cn } from "@/shared/presentation/ui/utils";

interface ToggleGroupContextValue {
  value: string;
  onValueChange: (value: string) => void;
}

const ToggleGroupContext = createContext<ToggleGroupContextValue | null>(null);

export function ToggleGroup({
  value,
  onValueChange,
  className,
  children,
  ...props
}: Omit<ComponentProps<"div">, "onChange"> & {
  value: string;
  onValueChange: (value: string) => void;
  children: ReactNode;
}) {
  return (
    <ToggleGroupContext value={{ value, onValueChange }}>
      <div
        role="group"
        className={cn(
          "inline-flex flex-wrap items-center rounded-lg border border-border bg-muted/40 p-1 gap-1",
          className
        )}
        {...props}
      >
        {children}
      </div>
    </ToggleGroupContext>
  );
}

export function ToggleGroupItem({
  value,
  className,
  children,
  ...props
}: ComponentProps<"button"> & { value: string }) {
  const ctx = use(ToggleGroupContext);
  const activo = ctx?.value === value;

  return (
    <button
      type="button"
      aria-pressed={activo}
      data-state={activo ? "on" : "off"}
      onClick={() => ctx?.onValueChange(value)}
      className={cn(
        "inline-flex items-center justify-center rounded-md px-3 py-1.5 text-sm font-medium whitespace-nowrap transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
        activo
          ? "bg-segmento text-foreground shadow-2xs"
          : "text-muted-foreground hover:text-foreground",
        className
      )}
      {...props}
    >
      {children}
    </button>
  );
}

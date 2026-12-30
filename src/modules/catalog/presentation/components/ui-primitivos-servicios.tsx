"use client";

import {
  createContext,
  use,
  type ComponentProps,
  type HTMLAttributes,
  type InputHTMLAttributes,
  type KeyboardEvent,
  type ReactNode,
  type Ref,
} from "react";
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

interface ToggleGroupContextValue {
  value: string;
  onValueChange: (next: string) => void;
}

const ToggleGroupContext = createContext<ToggleGroupContextValue | null>(null);

export function ToggleGroup<T extends string>({
  value,
  onValueChange,
  label,
  spacing = 1,
  className,
  children,
}: {
  value: T;
  onValueChange: (next: T) => void;
  label: string;
  spacing?: 0 | 1 | 2;
  className?: string;
  children: ReactNode;
}) {
  function onKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (
      event.key !== "ArrowLeft" &&
      event.key !== "ArrowRight" &&
      event.key !== "Home" &&
      event.key !== "End"
    ) {
      return;
    }
    const items = Array.from(
      event.currentTarget.querySelectorAll<HTMLButtonElement>('[role="radio"]'),
    );
    if (items.length === 0) return;

    const currentIndex = items.findIndex((item) => item === document.activeElement);
    if (currentIndex < 0) return;

    event.preventDefault();
    let nextIndex = currentIndex;
    if (event.key === "ArrowRight") nextIndex = (currentIndex + 1) % items.length;
    else if (event.key === "ArrowLeft") nextIndex = (currentIndex - 1 + items.length) % items.length;
    else if (event.key === "Home") nextIndex = 0;
    else if (event.key === "End") nextIndex = items.length - 1;

    const target = items[nextIndex];
    target?.focus();
    target?.click();
  }

  const gapClass = spacing === 2 ? "gap-1.5" : spacing === 1 ? "gap-1" : "gap-0";

  return (
    <ToggleGroupContext
      value={{
        value,
        onValueChange: onValueChange as (next: string) => void,
      }}
    >
      <div
        role="radiogroup"
        aria-label={label}
        onKeyDown={onKeyDown}
        className={cn(
          "inline-flex flex-wrap items-center rounded-xl border border-border bg-surface-subtle/75 p-1",
          gapClass,
          className,
        )}
      >
        {children}
      </div>
    </ToggleGroupContext>
  );
}

export function ToggleGroupItem<T extends string>({
  value,
  className,
  children,
}: {
  value: T;
  className?: string;
  children: ReactNode;
}) {
  const ctx = use(ToggleGroupContext);
  if (!ctx) {
    throw new Error("ToggleGroupItem debe usarse dentro de ToggleGroup");
  }

  const checked = ctx.value === value;

  return (
    <button
      type="button"
      role="radio"
      aria-checked={checked}
      tabIndex={checked ? 0 : -1}
      onClick={() => ctx.onValueChange(value)}
      className={cn(
        "inline-flex h-8 cursor-pointer items-center justify-center gap-1.5 rounded-lg px-3 text-xs font-medium whitespace-nowrap select-none",
        "transition-[background-color,color,box-shadow] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)]",
        "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
        checked
          ? "bg-segmento text-foreground shadow-card"
          : "text-muted-foreground [@media(hover:hover)_and_(pointer:fine)]:hover:text-foreground",
        className,
      )}
    >
      {children}
    </button>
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

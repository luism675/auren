"use client";

import { createContext, use, useId, type KeyboardEvent, type ReactNode } from "react";
import { cn } from "@/shared/presentation/ui/utils";

interface TabsContextValue<T extends string> {
  value: T;
  onValueChange: (next: T) => void;
  baseId: string;
}

const TabsContext = createContext<TabsContextValue<string> | null>(null);
const TabsListContext = createContext(false);

function useTabsContext<T extends string>() {
  const ctx = use(TabsContext);
  if (!ctx) {
    throw new Error("Tabs.Trigger y Tabs.Content deben usarse dentro de Tabs.Root");
  }
  return ctx as unknown as TabsContextValue<T>;
}

function handleHorizontalNav(
  event: KeyboardEvent<HTMLElement>,
  selector: string,
  autoClick: boolean,
) {
  if (
    event.key !== "ArrowLeft" &&
    event.key !== "ArrowRight" &&
    event.key !== "Home" &&
    event.key !== "End"
  ) {
    return;
  }

  const items = Array.from(event.currentTarget.querySelectorAll<HTMLButtonElement>(selector));
  if (items.length === 0) return;

  const currentIndex = items.findIndex((el) => el === document.activeElement);
  if (currentIndex < 0) return;

  event.preventDefault();
  let nextIndex = currentIndex;
  if (event.key === "ArrowRight") nextIndex = (currentIndex + 1) % items.length;
  else if (event.key === "ArrowLeft") nextIndex = (currentIndex - 1 + items.length) % items.length;
  else if (event.key === "Home") nextIndex = 0;
  else if (event.key === "End") nextIndex = items.length - 1;

  const next = items[nextIndex];
  next?.focus();
  if (autoClick) next?.click();
}

function TabsRoot<T extends string>({
  value,
  onValueChange,
  children,
}: {
  value: T;
  onValueChange: (next: T) => void;
  children: ReactNode;
}) {
  const baseId = useId();
  return (
    <TabsContext
      value={{
        value,
        onValueChange: onValueChange as (next: string) => void,
        baseId,
      }}
    >
      {children}
    </TabsContext>
  );
}

function TabsList({
  label,
  children,
  className,
}: {
  label: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <TabsListContext value={true}>
      <div
        role="tablist"
        aria-label={label}
        onKeyDown={(e) => handleHorizontalNav(e, '[role="tab"]', true)}
        className={cn(
          "flex flex-wrap items-center gap-1 rounded-2xl border border-border bg-surface-subtle/75 p-1",
          className,
        )}
      >
        {children}
      </div>
    </TabsListContext>
  );
}

function TabsTrigger<T extends string>({
  value,
  children,
  className,
}: {
  value: T;
  children: ReactNode;
  className?: string;
}) {
  const insideList = use(TabsListContext);
  if (!insideList) {
    throw new Error("Tabs.Trigger debe estar contenido dentro de Tabs.List");
  }

  const { value: activeValue, onValueChange, baseId } = useTabsContext<T>();
  const active = activeValue === value;

  return (
    <button
      id={`${baseId}-tab-${value}`}
      type="button"
      role="tab"
      aria-selected={active}
      aria-controls={`${baseId}-panel-${value}`}
      tabIndex={active ? 0 : -1}
      onClick={() => onValueChange(value)}
      className={cn(
        "inline-flex min-h-9 flex-auto shrink-0 cursor-pointer items-center justify-center gap-2 rounded-xl px-3 py-1.5 text-center text-xs font-medium whitespace-nowrap select-none touch-manipulation sm:flex-initial sm:px-3.5 sm:text-sm",
        "transition-[background-color,color,transform] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] active:scale-[0.98]",
        "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
        active
          ? "bg-segmento text-foreground shadow-card"
          : "text-muted-foreground [@media(hover:hover)_and_(pointer:fine)]:hover:text-foreground",
        className,
      )}
    >
      {children}
    </button>
  );
}

function TabsContent<T extends string>({
  value,
  children,
  className,
}: {
  value: T;
  children: ReactNode;
  className?: string;
}) {
  const { value: activeValue, baseId } = useTabsContext<T>();
  const active = activeValue === value;

  return (
    <div
      id={`${baseId}-panel-${value}`}
      role="tabpanel"
      aria-labelledby={`${baseId}-tab-${value}`}
      hidden={!active}
      className={cn(!active && "hidden", className)}
    >
      {children}
    </div>
  );
}

export const Tabs = {
  Root: TabsRoot,
  List: TabsList,
  Trigger: TabsTrigger,
  Content: TabsContent,
};

interface ToggleGroupContextValue<T extends string> {
  value: T;
  onValueChange: (next: T) => void;
}

const ToggleGroupContext = createContext<ToggleGroupContextValue<string> | null>(null);

export function ToggleGroup<T extends string>({
  value,
  onValueChange,
  label,
  className,
  children,
}: {
  value: T;
  onValueChange: (next: T) => void;
  label: string;
  className?: string;
  children: ReactNode;
}) {
  return (
    <ToggleGroupContext
      value={{ value, onValueChange: onValueChange as (next: string) => void }}
    >
      <div
        role="group"
        aria-label={label}
        onKeyDown={(e) => handleHorizontalNav(e, "button[data-toggle-item]", true)}
        className={cn("inline-flex flex-wrap items-center gap-1.5", className)}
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
  ...props
}: Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, "value"> & {
  value: T;
}) {
  const ctx = use(ToggleGroupContext);
  if (!ctx) {
    throw new Error("ToggleGroupItem debe usarse dentro de ToggleGroup");
  }

  const active = ctx.value === value;

  return (
    <button
      type="button"
      data-toggle-item=""
      data-state={active ? "on" : "off"}
      aria-pressed={active}
      onClick={() => ctx.onValueChange(value)}
      className={cn(
        "inline-flex min-h-8 cursor-pointer items-center justify-center gap-1.5 rounded-xl border px-3 py-1 text-xs font-medium select-none touch-manipulation",
        "transition-[background-color,color,border-color,transform] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] active:scale-[0.97]",
        "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
        active
          ? "border-primary/35 bg-segmento text-foreground shadow-xs"
          : "border-transparent bg-surface-subtle/75 text-muted-foreground [@media(hover:hover)_and_(pointer:fine)]:hover:text-foreground",
        className,
      )}
      {...props}
    >
      {children}
    </button>
  );
}

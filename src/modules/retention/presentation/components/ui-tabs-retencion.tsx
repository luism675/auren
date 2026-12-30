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
  function onKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (
      event.key !== "ArrowLeft" &&
      event.key !== "ArrowRight" &&
      event.key !== "Home" &&
      event.key !== "End"
    ) {
      return;
    }
    const triggers = Array.from(
      event.currentTarget.querySelectorAll<HTMLButtonElement>('[role="tab"]'),
    );
    if (triggers.length === 0) return;

    const currentIndex = triggers.findIndex((el) => el === document.activeElement);
    if (currentIndex < 0) return;

    event.preventDefault();
    let nextIndex = currentIndex;
    if (event.key === "ArrowRight") nextIndex = (currentIndex + 1) % triggers.length;
    else if (event.key === "ArrowLeft") nextIndex = (currentIndex - 1 + triggers.length) % triggers.length;
    else if (event.key === "Home") nextIndex = 0;
    else if (event.key === "End") nextIndex = triggers.length - 1;

    const nextTrigger = triggers[nextIndex];
    nextTrigger?.focus();
    nextTrigger?.click();
  }

  return (
    <TabsListContext value={true}>
      <div
        role="tablist"
        aria-label={label}
        onKeyDown={onKeyDown}
        className={cn(
          "flex w-full flex-wrap items-center gap-1 rounded-xl border border-border bg-surface-subtle/75 p-1 lg:w-auto",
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
        "inline-flex min-h-9 flex-auto cursor-pointer items-center justify-center rounded-lg px-3.5 py-1.5 text-xs font-medium whitespace-nowrap transition-colors duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] lg:flex-initial",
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
  if (activeValue !== value) return null;

  return (
    <div
      id={`${baseId}-panel-${value}`}
      role="tabpanel"
      aria-labelledby={`${baseId}-tab-${value}`}
      className={className}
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

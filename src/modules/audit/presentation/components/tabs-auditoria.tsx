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
    if (event.key !== "ArrowLeft" && event.key !== "ArrowRight" && event.key !== "Home" && event.key !== "End") {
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
          "inline-grid w-full grid-cols-2 rounded-xl border border-border bg-surface-subtle/75 p-1 sm:w-auto",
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
        "inline-flex min-h-8 cursor-pointer items-center justify-center rounded-lg px-3.5 py-1 text-xs font-medium whitespace-nowrap transition-colors duration-150 ease-[cubic-bezier(0.23,1,0.32,1)]",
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

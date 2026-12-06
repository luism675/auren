"use client";

import { createContext, use, useEffect, useId, useState, type ReactNode } from "react";
import { X } from "lucide-react";
import { cn } from "@/shared/presentation/ui/utils";
import { ActionButton } from "./ui-primitivos-servicios";

interface SheetContextValue {
  onClose: () => void;
  closeDisabled: boolean;
  titleId: string;
  descriptionId: string;
  hasDescription: boolean;
  setHasDescription: (value: boolean) => void;
}

const SheetContext = createContext<SheetContextValue | null>(null);

function useSheetContext() {
  const ctx = use(SheetContext);
  if (!ctx) {
    throw new Error("Los subcomponentes de Sheet deben usarse dentro de Sheet.Root");
  }
  return ctx;
}

function SheetRoot({
  open,
  onClose,
  escapeDisabled = false,
  closeDisabled = false,
  children,
}: {
  open: boolean;
  onClose: () => void;
  escapeDisabled?: boolean;
  closeDisabled?: boolean;
  children: ReactNode;
}) {
  const titleId = useId();
  const descriptionId = useId();
  const [hasDescription, setHasDescription] = useState(false);

  useEffect(() => {
    if (!open || escapeDisabled || closeDisabled) return;
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") onClose();
    }
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [open, escapeDisabled, closeDisabled, onClose]);

  if (!open) return null;

  return (
    <SheetContext
      value={{
        onClose,
        closeDisabled,
        titleId,
        descriptionId,
        hasDescription,
        setHasDescription,
      }}
    >
      <div
        className="fixed inset-0 z-50 flex justify-end"
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        aria-describedby={hasDescription ? descriptionId : undefined}
      >
        <div
          className="fixed inset-0 bg-foreground/25 backdrop-blur-[1px] transition-opacity duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] starting:opacity-0 motion-reduce:transition-none"
          onClick={() => {
            if (!closeDisabled) onClose();
          }}
          aria-hidden="true"
        />
        <aside
          className={cn(
            "relative z-10 flex h-dvh w-full max-w-full flex-col border-l border-border bg-card text-card-foreground shadow-popover sm:max-w-xl",
            "transition-[transform,opacity] duration-220 ease-[cubic-bezier(0.22,1,0.36,1)]",
            "starting:translate-x-6 starting:opacity-0 motion-reduce:transition-none motion-reduce:starting:translate-x-0",
          )}
        >
          {children}
        </aside>
      </div>
    </SheetContext>
  );
}

function SheetHeader({ children, className }: { children: ReactNode; className?: string }) {
  const { onClose, closeDisabled } = useSheetContext();

  return (
    <header
      className={cn(
        "flex shrink-0 items-start justify-between gap-3 border-b border-border px-5 py-4 sm:px-6",
        className,
      )}
    >
      <div className="flex min-w-0 flex-1 flex-col gap-1.5">{children}</div>
      <ActionButton
        type="button"
        variant="ghost"
        size="icon"
        disabled={closeDisabled}
        aria-label="Cerrar panel de servicio"
        onClick={onClose}
        className="shrink-0"
      >
        <X aria-hidden="true" />
      </ActionButton>
    </header>
  );
}

function SheetTitle({ children, className }: { children: ReactNode; className?: string }) {
  const { titleId } = useSheetContext();

  return (
    <h2
      id={titleId}
      className={cn(
        "min-w-0 text-base leading-snug font-semibold text-foreground wrap-anywhere sm:text-lg",
        className,
      )}
    >
      {children}
    </h2>
  );
}

function SheetDescription({ children, className }: { children: ReactNode; className?: string }) {
  const { descriptionId, setHasDescription } = useSheetContext();

  useEffect(() => {
    setHasDescription(true);
    return () => setHasDescription(false);
  }, [setHasDescription]);

  return (
    <p
      id={descriptionId}
      className={cn(
        "min-w-0 text-xs leading-relaxed text-muted-foreground wrap-anywhere sm:text-sm",
        className,
      )}
    >
      {children}
    </p>
  );
}

function SheetBody({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <div className={cn("table-scroll min-h-0 flex-1 overflow-y-auto px-5 py-4 sm:px-6", className)}>
      {children}
    </div>
  );
}

function SheetFooter({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <footer
      className={cn(
        "flex shrink-0 flex-col-reverse gap-2 border-t border-border px-5 py-3.5 sm:flex-row sm:items-center sm:justify-end sm:px-6",
        className,
      )}
    >
      {children}
    </footer>
  );
}

export const Sheet = {
  Root: SheetRoot,
  Header: SheetHeader,
  Title: SheetTitle,
  Description: SheetDescription,
  Body: SheetBody,
  Footer: SheetFooter,
};

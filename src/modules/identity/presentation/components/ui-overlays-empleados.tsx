"use client";

import { createContext, use, useEffect, useId, useState, type ReactNode } from "react";
import { cn } from "@/shared/presentation/ui/utils";

export { Sheet } from "./sheet-empleado";

interface AlertDialogContextValue {
  titleId: string;
  descriptionId: string;
  hasDescription: boolean;
  setHasDescription: (value: boolean) => void;
}

const AlertDialogContext = createContext<AlertDialogContextValue | null>(null);

function useAlertDialogContext() {
  const ctx = use(AlertDialogContext);
  if (!ctx) {
    throw new Error("Los subcomponentes de AlertDialog deben usarse dentro de AlertDialog.Root");
  }
  return ctx;
}

function AlertDialogRoot({
  open,
  onClose,
  closeDisabled = false,
  size = "sm",
  children,
}: {
  open: boolean;
  onClose: () => void;
  closeDisabled?: boolean;
  size?: "sm" | "md";
  children: ReactNode;
}) {
  const titleId = useId();
  const descriptionId = useId();
  const [hasDescription, setHasDescription] = useState(false);

  useEffect(() => {
    if (!open || closeDisabled) return;
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") onClose();
    }
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [open, closeDisabled, onClose]);

  if (!open) return null;

  return (
    <AlertDialogContext value={{ titleId, descriptionId, hasDescription, setHasDescription }}>
      <div
        className="fixed inset-0 z-50 flex items-center justify-center p-4"
        role="alertdialog"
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
        <div
          className={cn(
            "relative z-10 flex w-full flex-col overflow-hidden rounded-2xl border border-border bg-card text-card-foreground shadow-popover",
            "transition-[transform,opacity] duration-200 ease-[cubic-bezier(0.23,1,0.32,1)]",
            "starting:scale-[0.96] starting:opacity-0 motion-reduce:transition-none",
            size === "md" ? "max-w-lg" : "max-w-md",
          )}
        >
          {children}
        </div>
      </div>
    </AlertDialogContext>
  );
}

function AlertDialogHeader({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <header className={cn("flex flex-col gap-1.5 border-b border-border px-5 py-4 sm:px-6", className)}>
      {children}
    </header>
  );
}

function AlertDialogTitle({ children, className }: { children: ReactNode; className?: string }) {
  const { titleId } = useAlertDialogContext();
  return (
    <h2
      id={titleId}
      className={cn("text-lg font-semibold tracking-[-0.01em] text-foreground", className)}
    >
      {children}
    </h2>
  );
}

function AlertDialogDescription({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  const { descriptionId, setHasDescription } = useAlertDialogContext();

  useEffect(() => {
    setHasDescription(true);
    return () => setHasDescription(false);
  }, [setHasDescription]);

  return (
    <p id={descriptionId} className={cn("text-sm leading-relaxed text-muted-foreground", className)}>
      {children}
    </p>
  );
}

function AlertDialogBody({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <div
      className={cn(
        "table-scroll max-h-[calc(100dvh-14rem)] overflow-y-auto px-5 py-4 sm:px-6",
        className,
      )}
    >
      {children}
    </div>
  );
}

function AlertDialogFooter({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <footer
      className={cn(
        "flex flex-col-reverse gap-2 border-t border-border px-5 py-3.5 sm:flex-row sm:justify-end sm:px-6",
        className,
      )}
    >
      {children}
    </footer>
  );
}

export const AlertDialog = {
  Root: AlertDialogRoot,
  Header: AlertDialogHeader,
  Title: AlertDialogTitle,
  Description: AlertDialogDescription,
  Body: AlertDialogBody,
  Footer: AlertDialogFooter,
};

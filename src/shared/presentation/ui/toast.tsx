"use client";

import { useSyncExternalStore } from "react";
import { CheckCircle2, X, XCircle } from "lucide-react";
import { cn } from "./utils";

type ToastKind = "success" | "error";

interface ToastItem {
  id: number;
  kind: ToastKind;
  message: string;
}

let nextId = 1;
let items: ToastItem[] = [];
const listeners = new Set<() => void>();

function notify() {
  for (const listener of listeners) listener();
}

function addToast(kind: ToastKind, message: string) {
  const id = nextId++;
  items = [...items, { id, kind, message }];
  notify();
  setTimeout(() => {
    dismissToast(id);
  }, 4000);
}

function dismissToast(id: number) {
  const next = items.filter((t) => t.id !== id);
  if (next.length !== items.length) {
    items = next;
    notify();
  }
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

function getSnapshot() {
  return items;
}

const EMPTY_SNAPSHOT: ToastItem[] = [];

export const toast = {
  success: (message: string) => addToast("success", message),
  error: (message: string) => addToast("error", message),
};

export function Toaster() {
  const toasts = useSyncExternalStore(subscribe, getSnapshot, () => EMPTY_SNAPSHOT);

  if (toasts.length === 0) return null;

  return (
    <div
      aria-live="polite"
      className="pointer-events-none fixed right-4 bottom-4 z-50 flex w-full max-w-sm flex-col gap-2 pl-4 sm:right-6 sm:bottom-6"
    >
      {toasts.map((item) => {
        const isSuccess = item.kind === "success";
        return (
          <div
            key={item.id}
            role={isSuccess ? "status" : "alert"}
            className={cn(
              "pointer-events-auto flex items-center gap-3 rounded-2xl border bg-card px-4 py-3 text-sm text-foreground shadow-popover",
              "transition-[transform,opacity] duration-200 ease-[cubic-bezier(0.23,1,0.32,1)]",
              "starting:translate-y-2 starting:opacity-0",
              isSuccess ? "border-border" : "border-destructive/30",
            )}
          >
            {isSuccess ? (
              <CheckCircle2 className="h-4 w-4 shrink-0 text-success" />
            ) : (
              <XCircle className="h-4 w-4 shrink-0 text-destructive" />
            )}
            <span className="flex-1 leading-snug">{item.message}</span>
            <button
              type="button"
              onClick={() => dismissToast(item.id)}
              aria-label="Cerrar aviso"
              className="rounded-lg p-1 text-muted-foreground transition-colors duration-150 hover:bg-surface-subtle hover:text-foreground"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        );
      })}
    </div>
  );
}

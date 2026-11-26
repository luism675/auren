"use client";

import { useEffect, useId, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { AlertTriangle, Archive, Trash2 } from "lucide-react";
import { useEliminarMiCuenta } from "../hooks/use-usuarios";
import { ApiError } from "@/shared/presentation/api-client";
import { Button } from "@/shared/presentation/ui/button";
import { Dialog } from "@/shared/presentation/ui/dialog";
import { toast } from "@/shared/presentation/ui/toast";
import { cn } from "@/shared/presentation/ui/utils";

const HOLD_DURATION_MS = 1400;

export function ModalEliminarCuenta({
  open,
  email,
  modo,
  onCambiarModo,
  onClose,
}: {
  open: boolean;
  email: string;
  modo: "soft" | "hard";
  onCambiarModo: (next: "soft" | "hard") => void;
  onClose: () => void;
}) {
  const router = useRouter();
  const eliminarCuenta = useEliminarMiCuenta();
  const checkboxId = useId();
  const [confirmacionUnClic, setConfirmacionUnClic] = useState(false);
  const [manteniendo, setManteniendo] = useState(false);
  const [avisoMantener, setAvisoMantener] = useState(false);
  const holdTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const completedHoldRef = useRef(false);

  function cancelarHold(mostrarAviso = false) {
    if (holdTimerRef.current) {
      clearTimeout(holdTimerRef.current);
      holdTimerRef.current = null;
    }
    setManteniendo(false);
    if (mostrarAviso && !completedHoldRef.current) {
      setAvisoMantener(true);
    }
  }

  useEffect(() => {
    return () => {
      if (holdTimerRef.current) clearTimeout(holdTimerRef.current);
    };
  }, []);

  async function ejecutarEliminacion(permanente: boolean) {
    try {
      await eliminarCuenta.mutateAsync({ permanente });
      toast.success(
        permanente
          ? "Tu cuenta fue eliminada permanentemente"
          : "Tu cuenta fue dada de baja",
      );
      onClose();
      router.push("/iniciar-sesion");
      router.refresh();
    } catch (error) {
      toast.error(
        error instanceof ApiError
          ? error.message
          : "No pudimos eliminar tu cuenta. Revisa tu conexión e intenta de nuevo.",
      );
    }
  }

  function iniciarHold() {
    if (eliminarCuenta.isPending || confirmacionUnClic) return;
    completedHoldRef.current = false;
    setAvisoMantener(false);
    setManteniendo(true);
    holdTimerRef.current = setTimeout(() => {
      holdTimerRef.current = null;
      completedHoldRef.current = true;
      setManteniendo(false);
      void ejecutarEliminacion(true);
    }, HOLD_DURATION_MS);
  }

  function seleccionarModo(next: "soft" | "hard") {
    cancelarHold(false);
    setAvisoMantener(false);
    setConfirmacionUnClic(false);
    onCambiarModo(next);
  }

  function handleCerrar() {
    cancelarHold(false);
    setConfirmacionUnClic(false);
    setAvisoMantener(false);
    onClose();
  }

  function handleModoKeyDown(event: React.KeyboardEvent<HTMLButtonElement>) {
    if (
      event.key === "ArrowDown" ||
      event.key === "ArrowRight" ||
      event.key === "ArrowUp" ||
      event.key === "ArrowLeft"
    ) {
      event.preventDefault();
      seleccionarModo(modo === "soft" ? "hard" : "soft");
    }
  }

  return (
    <Dialog
      open={open}
      onClose={handleCerrar}
      size="md"
      title="Eliminar mi cuenta"
      description={`Confirma cómo deseas dar de baja tu cuenta (${email}).`}
    >
      <div className="flex flex-col gap-5">
        <div
          className="grid gap-3"
          role="radiogroup"
          aria-label="Tipo de eliminación de cuenta"
        >
          <button
            type="button"
            role="radio"
            aria-checked={modo === "soft"}
            onClick={() => seleccionarModo("soft")}
            onKeyDown={handleModoKeyDown}
            className={cn(
              "flex cursor-pointer items-start gap-3 rounded-xl border p-3.5 text-left select-none touch-manipulation",
              "transition-[transform,border-color,background-color] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)]",
              "active:scale-[0.99] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
              modo === "soft"
                ? "border-primary bg-surface-subtle/70 ring-1 ring-primary/30"
                : "border-border [@media(hover:hover)_and_(pointer:fine)]:hover:bg-surface-subtle/40",
            )}
          >
            <Archive className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden="true" />
            <div className="flex min-w-0 flex-col gap-1">
              <p className="text-sm font-semibold text-foreground">
                Deshabilitar temporalmente
              </p>
              <p className="text-xs leading-relaxed text-muted-foreground">
                Desactiva tu acceso y oculta la cuenta conservando la trazabilidad histórica de órdenes y clientes.
              </p>
            </div>
          </button>

          <button
            type="button"
            role="radio"
            aria-checked={modo === "hard"}
            onClick={() => seleccionarModo("hard")}
            onKeyDown={handleModoKeyDown}
            className={cn(
              "flex cursor-pointer items-start gap-3 rounded-xl border p-3.5 text-left select-none touch-manipulation",
              "transition-[transform,border-color,background-color] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)]",
              "active:scale-[0.99] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
              modo === "hard"
                ? "border-destructive bg-destructive-soft/40 ring-1 ring-destructive/30"
                : "border-border [@media(hover:hover)_and_(pointer:fine)]:hover:bg-surface-subtle/40",
            )}
          >
            <Trash2 className="mt-0.5 size-4 shrink-0 text-destructive" aria-hidden="true" />
            <div className="flex min-w-0 flex-col gap-1">
              <p className="text-sm font-semibold text-foreground">
                Eliminar permanentemente
              </p>
              <p className="text-xs leading-relaxed text-muted-foreground">
                Borrado físico e irreversible en la base de datos. Úsalo solo si creaste la cuenta por error.
              </p>
            </div>
          </button>
        </div>

        {modo === "hard" ? (
          <div className="flex flex-col gap-3">
            <div className="flex items-start gap-2.5 rounded-xl border border-destructive/30 bg-destructive-soft/35 p-3 text-xs text-destructive">
              <AlertTriangle className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
              <span className="leading-relaxed">
                Esta acción eliminará tu usuario de la base de datos de forma definitiva.
              </span>
            </div>

            <label
              htmlFor={checkboxId}
              className="flex cursor-pointer items-center gap-2.5 rounded-xl border border-border bg-surface-subtle/30 px-3 py-2.5 text-xs text-foreground select-none"
            >
              <input
                id={checkboxId}
                type="checkbox"
                checked={confirmacionUnClic}
                onChange={(e) => {
                  cancelarHold(false);
                  setAvisoMantener(false);
                  setConfirmacionUnClic(e.target.checked);
                }}
                className="size-4 accent-destructive"
              />
              <span>Habilitar confirmación con un solo clic (accesibilidad)</span>
            </label>

            {avisoMantener ? (
              <p role="status" className="text-xs font-medium text-destructive">
                Mantén presionado el botón durante 1,4 segundos para confirmar el borrado definitivo.
              </p>
            ) : null}
          </div>
        ) : null}

        <div className="flex flex-col-reverse gap-2.5 sm:flex-row sm:justify-end">
          <Button
            variant="outline"
            onClick={handleCerrar}
            disabled={eliminarCuenta.isPending}
          >
            Cancelar
          </Button>

          {modo === "soft" ? (
            <Button
              variant="destructive"
              onClick={() => void ejecutarEliminacion(false)}
              disabled={eliminarCuenta.isPending}
            >
              {eliminarCuenta.isPending ? "Procesando..." : "Dar de baja mi cuenta"}
            </Button>
          ) : confirmacionUnClic ? (
            <Button
              variant="destructive"
              onClick={() => void ejecutarEliminacion(true)}
              disabled={eliminarCuenta.isPending}
            >
              {eliminarCuenta.isPending ? "Procesando..." : "Eliminar permanentemente"}
            </Button>
          ) : (
            <button
              type="button"
              disabled={eliminarCuenta.isPending}
              onPointerDown={(e) => {
                if (e.button === 0) iniciarHold();
              }}
              onPointerUp={() => cancelarHold(true)}
              onPointerCancel={() => cancelarHold(false)}
              onPointerLeave={() => {
                if (manteniendo) cancelarHold(true);
              }}
              onKeyDown={(e) => {
                if ((e.key === " " || e.key === "Enter") && !e.repeat) {
                  e.preventDefault();
                  iniciarHold();
                }
              }}
              onKeyUp={(e) => {
                if (e.key === " " || e.key === "Enter") {
                  e.preventDefault();
                  cancelarHold(true);
                }
              }}
              aria-label="Mantén presionado 1,4 segundos para eliminar permanentemente"
              className={cn(
                "relative inline-flex h-10 cursor-pointer items-center justify-center overflow-hidden rounded-xl bg-destructive px-4 text-sm font-medium text-destructive-foreground select-none touch-manipulation",
                "transition-transform duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] active:scale-[0.97]",
                "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2",
                "disabled:pointer-events-none disabled:opacity-50",
              )}
            >
              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-foreground/25"
                style={{
                  clipPath: manteniendo ? "inset(0 0 0 0)" : "inset(0 100% 0 0)",
                  transition: manteniendo
                    ? `clip-path ${HOLD_DURATION_MS}ms linear`
                    : "clip-path 200ms cubic-bezier(0.23, 1, 0.32, 1)",
                }}
              />
              <span className="relative z-10">
                {eliminarCuenta.isPending
                  ? "Procesando..."
                  : manteniendo
                    ? "Mantén presionado..."
                    : "Mantén para eliminar"}
              </span>
            </button>
          )}
        </div>
      </div>
    </Dialog>
  );
}

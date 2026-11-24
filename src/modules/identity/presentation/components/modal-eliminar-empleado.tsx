"use client";

import { useState } from "react";
import { AlertTriangle, Archive, Trash2 } from "lucide-react";
import type { UsuarioDto } from "../../contracts";
import { useEliminarUsuario } from "../hooks/use-usuarios";
import { ApiError } from "@/shared/presentation/api-client";
import { Button } from "@/shared/presentation/ui/button";
import { Dialog } from "@/shared/presentation/ui/dialog";
import { toast } from "@/shared/presentation/ui/toast";
import { cn } from "@/shared/presentation/ui/utils";

type ModoEliminacion = "soft" | "hard";

export function ModalEliminarEmpleado({
  empleado,
  onClose,
}: {
  empleado: UsuarioDto | null;
  onClose: () => void;
}) {
  const eliminarUsuario = useEliminarUsuario();
  const [modo, setModo] = useState<ModoEliminacion>("soft");

  const nombreCompleto = empleado ? `${empleado.nombre} ${empleado.apellido}`.trim() : "";

  async function handleConfirmar() {
    if (!empleado) return;
    const permanente = modo === "hard";
    try {
      await eliminarUsuario.mutateAsync({ id: empleado.id, permanente });
      toast.success(
        permanente
          ? `${nombreCompleto} fue eliminado permanentemente`
          : `${nombreCompleto} fue dado de baja correctamente`,
      );
      setModo("soft");
      onClose();
    } catch (error) {
      toast.error(
        error instanceof ApiError
          ? error.message
          : "No pudimos eliminar el empleado. Revisa tu conexión e intenta de nuevo.",
      );
    }
  }

  return (
    <Dialog
      open={empleado !== null}
      onClose={() => {
        setModo("soft");
        onClose();
      }}
      size="md"
      title="Eliminar empleado"
      description={
        empleado
          ? `Selecciona cómo deseas eliminar la cuenta de ${nombreCompleto} (${empleado.email}).`
          : undefined
      }
    >
      {empleado ? (
        <div className="space-y-5">
          <div className="grid gap-3" role="radiogroup" aria-label="Tipo de eliminación">
            <button
              type="button"
              role="radio"
              aria-checked={modo === "soft"}
              onClick={() => setModo("soft")}
              className={cn(
                "flex cursor-pointer items-start gap-3 rounded-xl border p-3.5 text-left transition-colors",
                modo === "soft"
                  ? "border-primary bg-surface-subtle/70"
                  : "border-border hover:bg-surface-subtle/40",
              )}
            >
              <Archive className="mt-0.5 h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
              <div className="space-y-1">
                <p className="text-sm font-semibold text-foreground">
                  Dar de baja (Soft delete)
                </p>
                <p className="text-xs leading-relaxed text-muted-foreground">
                  Recomendado. Revoca sus sesiones activas, oculta la cuenta del listado y bloquea el inicio de sesión conservando el historial de órdenes y clientes asociados.
                </p>
              </div>
            </button>

            <button
              type="button"
              role="radio"
              aria-checked={modo === "hard"}
              onClick={() => setModo("hard")}
              className={cn(
                "flex cursor-pointer items-start gap-3 rounded-xl border p-3.5 text-left transition-colors",
                modo === "hard"
                  ? "border-destructive bg-destructive-soft/40"
                  : "border-border hover:bg-surface-subtle/40",
              )}
            >
              <Trash2 className="mt-0.5 h-4 w-4 shrink-0 text-destructive" aria-hidden="true" />
              <div className="space-y-1">
                <p className="text-sm font-semibold text-foreground">
                  Eliminar permanentemente (Hard delete)
                </p>
                <p className="text-xs leading-relaxed text-muted-foreground">
                  Borrado físico e irreversible en la base de datos. Úsalo solo para cuentas creadas por error o de prueba.
                </p>
              </div>
            </button>
          </div>

          {modo === "hard" ? (
            <div className="flex items-start gap-2.5 rounded-xl border border-destructive/30 bg-destructive-soft/30 p-3 text-xs text-destructive">
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
              <span>
                Esta acción eliminará el registro de PostgreSQL de forma definitiva y no se podrá deshacer.
              </span>
            </div>
          ) : null}

          <div className="flex flex-col-reverse gap-2.5 sm:flex-row sm:justify-end">
            <Button
              variant="outline"
              onClick={() => {
                setModo("soft");
                onClose();
              }}
              disabled={eliminarUsuario.isPending}
              className="w-full sm:w-auto"
            >
              Cancelar
            </Button>
            <Button
              variant="destructive"
              onClick={handleConfirmar}
              disabled={eliminarUsuario.isPending}
              className="w-full sm:w-auto"
            >
              {eliminarUsuario.isPending
                ? "Procesando..."
                : modo === "hard"
                  ? "Eliminar permanentemente"
                  : "Dar de baja"}
            </Button>
          </div>
        </div>
      ) : null}
    </Dialog>
  );
}

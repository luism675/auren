"use client";

import { useState } from "react";
import { AlertTriangle, Archive, Trash2 } from "lucide-react";
import type { UsuarioDto } from "../../contracts";
import { useEliminarUsuario } from "../hooks/use-usuarios";
import { getNombreCompletoEmpleado } from "../lib/formato-empleado";
import { ApiError } from "@/shared/presentation/api-client";
import { toast } from "@/shared/presentation/ui/toast";
import { cn } from "@/shared/presentation/ui/utils";
import { useEmpleados } from "./empleados-provider";
import { FieldLegend, FieldSet } from "./ui-campos-empleados";
import { AlertDialog } from "./ui-overlays-empleados";
import {
  ActionButton,
  Alert,
  AlertDescription,
  AlertTitle,
  Spinner,
} from "./ui-primitivos-empleados";

type ModoEliminacion = "soft" | "hard";

function DialogoEliminarEmpleado({
  empleado,
  onClose,
}: {
  empleado: UsuarioDto;
  onClose: () => void;
}) {
  const eliminarUsuario = useEliminarUsuario();
  const [modo, setModo] = useState<ModoEliminacion>("soft");

  const nombreCompleto = getNombreCompletoEmpleado(empleado);
  const pending = eliminarUsuario.isPending;

  async function handleConfirmar() {
    const permanente = modo === "hard";
    try {
      await eliminarUsuario.mutateAsync({ id: empleado.id, permanente });
      toast.success(
        permanente
          ? `${nombreCompleto} fue eliminado permanentemente`
          : `${nombreCompleto} fue dado de baja correctamente`,
      );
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
    <AlertDialog.Root open closeDisabled={pending} onClose={onClose} size="md">
      <AlertDialog.Header>
        <AlertDialog.Title>Eliminar empleado</AlertDialog.Title>
        <AlertDialog.Description>
          Selecciona cómo deseas eliminar la cuenta de {nombreCompleto} ({empleado.email}).
        </AlertDialog.Description>
      </AlertDialog.Header>

      <AlertDialog.Body className="flex flex-col gap-4">
        <FieldSet>
          <FieldLegend variant="label" className="sr-only">
            Tipo de eliminación
          </FieldLegend>

          <div className="grid gap-3" role="radiogroup" aria-label="Tipo de eliminación">
            <button
              type="button"
              role="radio"
              aria-checked={modo === "soft"}
              disabled={pending}
              onClick={() => setModo("soft")}
              className={cn(
                "flex cursor-pointer items-start gap-3 rounded-xl border p-3.5 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                modo === "soft"
                  ? "border-primary bg-surface-subtle/70"
                  : "border-border [@media(hover:hover)_and_(pointer:fine)]:hover:bg-surface-subtle/40",
              )}
            >
              <Archive className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden="true" />
              <div className="flex flex-col gap-1">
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
              disabled={pending}
              onClick={() => setModo("hard")}
              className={cn(
                "flex cursor-pointer items-start gap-3 rounded-xl border p-3.5 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                modo === "hard"
                  ? "border-destructive bg-destructive-soft/40"
                  : "border-border [@media(hover:hover)_and_(pointer:fine)]:hover:bg-surface-subtle/40",
              )}
            >
              <Trash2 className="mt-0.5 size-4 shrink-0 text-destructive" aria-hidden="true" />
              <div className="flex flex-col gap-1">
                <p className="text-sm font-semibold text-foreground">
                  Eliminar permanentemente (Hard delete)
                </p>
                <p className="text-xs leading-relaxed text-muted-foreground">
                  Borrado físico e irreversible en la base de datos. Úsalo solo para cuentas creadas por error o de prueba.
                </p>
              </div>
            </button>
          </div>
        </FieldSet>

        {modo === "hard" ? (
          <Alert variant="destructive">
            <AlertTriangle aria-hidden="true" />
            <AlertTitle>Acción irreversible</AlertTitle>
            <AlertDescription>
              Esta acción eliminará el registro de PostgreSQL de forma definitiva y no se podrá deshacer.
            </AlertDescription>
          </Alert>
        ) : null}
      </AlertDialog.Body>

      <AlertDialog.Footer>
        <ActionButton
          type="button"
          variant="outline"
          onClick={onClose}
          disabled={pending}
          className="w-full sm:w-auto"
        >
          Cancelar
        </ActionButton>
        <ActionButton
          type="button"
          variant="destructive"
          onClick={handleConfirmar}
          disabled={pending}
          className="w-full sm:w-auto"
        >
          {pending ? <Spinner data-icon="inline-start" /> : null}
          <span>
            {pending
              ? "Procesando..."
              : modo === "hard"
                ? "Eliminar permanentemente"
                : "Dar de baja"}
          </span>
        </ActionButton>
      </AlertDialog.Footer>
    </AlertDialog.Root>
  );
}

export function ModalEliminarEmpleado() {
  const {
    state: { empleadoEliminar },
    actions: { cerrarEliminar },
  } = useEmpleados();

  if (!empleadoEliminar) return null;

  return (
    <DialogoEliminarEmpleado
      key={empleadoEliminar.id}
      empleado={empleadoEliminar}
      onClose={cerrarEliminar}
    />
  );
}

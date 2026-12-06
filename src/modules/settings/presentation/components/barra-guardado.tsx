"use client";

import { RotateCcw } from "lucide-react";
import { formatearActualizacion } from "../lib/marca-utils";
import { useConfiguracionForm } from "./configuracion-provider";
import { ActionButton, CardFooter, Spinner } from "./ui-primitivos";

export function BarraGuardado() {
  const {
    state: { configuracion, dirty, isSaving },
    actions: { resetChanges },
  } = useConfiguracionForm();

  return (
    <CardFooter className="bg-surface-subtle/25">
      <p className="text-xs text-muted-foreground tabular-nums" aria-live="polite">
        {dirty ? (
          <span className="inline-flex items-center gap-1.5 font-medium text-warning">
            <span className="size-1.5 shrink-0 rounded-full bg-warning" aria-hidden="true" />
            Tienes cambios sin guardar
          </span>
        ) : (
          `Última actualización: ${formatearActualizacion(configuracion.updatedAt)}`
        )}
      </p>

      <div className="flex flex-col-reverse gap-2 sm:flex-row sm:items-center">
        {dirty ? (
          <ActionButton
            type="button"
            variant="ghost"
            disabled={isSaving}
            onClick={resetChanges}
            className="w-full sm:w-auto"
          >
            <RotateCcw data-icon="inline-start" aria-hidden="true" />
            <span>Descartar</span>
          </ActionButton>
        ) : null}

        <ActionButton
          type="submit"
          disabled={!dirty || isSaving}
          className="w-full sm:w-auto"
        >
          {isSaving ? <Spinner data-icon="inline-start" /> : null}
          <span>{isSaving ? "Guardando..." : "Guardar cambios"}</span>
        </ActionButton>
      </div>
    </CardFooter>
  );
}

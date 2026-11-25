"use client";

import { AlertTriangle } from "lucide-react";
import type { ClienteResumenDto } from "../../contracts";
import { useArchivarCliente } from "../hooks/use-clientes";
import { ApiError } from "@/shared/presentation/api-client";
import { Button } from "@/shared/presentation/ui/button";
import { Dialog } from "@/shared/presentation/ui/dialog";
import { toast } from "@/shared/presentation/ui/toast";

interface ModalArchivarClienteProps {
  cliente: ClienteResumenDto | null;
  onClose: () => void;
  onArchivado?: () => void;
}

function nombreCliente(cliente: ClienteResumenDto): string {
  if (cliente.tipo === "EMPRESA") {
    return cliente.nombre.trim() || cliente.razonSocial?.trim() || "Empresa sin nombre";
  }
  return `${cliente.nombre} ${cliente.apellido ?? ""}`.trim();
}

/** Confirmación para archivar (soft delete) un cliente conservando su historial de órdenes. */
export function ModalArchivarCliente({ cliente, onClose, onArchivado }: ModalArchivarClienteProps) {
  const archivar = useArchivarCliente();

  async function handleConfirmar() {
    if (!cliente) return;
    try {
      await archivar.mutateAsync(cliente.id);
      toast.success("Cliente archivado correctamente");
      onClose();
      onArchivado?.();
    } catch (error) {
      toast.error(
        error instanceof ApiError
          ? error.message
          : "No pudimos archivar el cliente. Revisa tu conexión e intenta de nuevo.",
      );
    }
  }

  return (
    <Dialog
      open={cliente !== null}
      onClose={() => {
        if (!archivar.isPending) onClose();
      }}
      size="sm"
      title="Archivar cliente"
      description={
        cliente ? `Vas a archivar a ${nombreCliente(cliente)} del directorio activo.` : undefined
      }
    >
      {cliente ? (
        <div className="space-y-5">
          <div className="flex items-start gap-2.5 rounded-xl border border-destructive/30 bg-destructive-soft/30 p-3 text-xs leading-relaxed text-foreground">
            <AlertTriangle
              className="mt-0.5 h-4 w-4 shrink-0 text-destructive"
              aria-hidden="true"
            />
            <span>
              El cliente dejará de aparecer en los listados y búsquedas, pero sus órdenes de
              servicio, cobros y certificados históricos se conservarán intactos.
            </span>
          </div>

          <div className="flex flex-col-reverse gap-2.5 sm:flex-row sm:justify-end">
            <Button
              type="button"
              variant="outline"
              onClick={onClose}
              disabled={archivar.isPending}
              className="w-full sm:w-auto"
            >
              Cancelar
            </Button>
            <Button
              type="button"
              variant="destructive"
              onClick={handleConfirmar}
              disabled={archivar.isPending}
              className="w-full sm:w-auto"
            >
              {archivar.isPending ? "Archivando..." : "Archivar cliente"}
            </Button>
          </div>
        </div>
      ) : null}
    </Dialog>
  );
}

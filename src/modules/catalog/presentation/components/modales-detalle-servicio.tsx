"use client";

import type { ServicioDto } from "../../contracts";
import { useActualizarServicio } from "../hooks/use-servicios";
import { ApiError } from "@/shared/presentation/api-client";
import { Button } from "@/shared/presentation/ui/button";
import { Dialog } from "@/shared/presentation/ui/dialog";
import { toast } from "@/shared/presentation/ui/toast";

export function ModalConfirmarEstadoServicio({
  servicio,
  onClose,
}: {
  servicio: ServicioDto | null;
  onClose: () => void;
}) {
  const actualizarServicio = useActualizarServicio();
  const desactivando = servicio?.activo ?? false;

  async function handleConfirmar() {
    if (!servicio) return;
    const siguienteEstado = !servicio.activo;
    try {
      await actualizarServicio.mutateAsync({ id: servicio.id, input: { activo: siguienteEstado } });
      toast.success(
        siguienteEstado
          ? `Servicio "${servicio.nombre}" activado`
          : `Servicio "${servicio.nombre}" desactivado`,
      );
      onClose();
    } catch (error) {
      toast.error(
        error instanceof ApiError
          ? error.message
          : "No pudimos actualizar el estado del servicio. Intenta de nuevo.",
      );
    }
  }

  return (
    <Dialog
      size="sm"
      open={servicio !== null}
      onClose={onClose}
      title={desactivando ? "Desactivar servicio" : "Activar servicio"}
    >
      {servicio ? (
        <div className="flex flex-col gap-5">
          <p className="text-sm leading-relaxed text-muted-foreground">
            {desactivando ? (
              <>
                El servicio{" "}
                <span className="font-medium text-foreground">&ldquo;{servicio.nombre}&rdquo;</span>{" "}
                dejará de aparecer disponible al programar nuevas citas, pero se conservará en el
                historial.
              </>
            ) : (
              <>
                El servicio{" "}
                <span className="font-medium text-foreground">&ldquo;{servicio.nombre}&rdquo;</span>{" "}
                volverá a estar disponible para programar nuevas citas.
              </>
            )}
          </p>
          <div className="flex flex-col-reverse gap-2.5 border-t border-border pt-4 sm:flex-row sm:justify-end">
            <Button
              type="button"
              variant="outline"
              onClick={onClose}
              disabled={actualizarServicio.isPending}
            >
              Cancelar
            </Button>
            <Button
              type="button"
              variant={desactivando ? "destructive" : "primary"}
              onClick={() => void handleConfirmar()}
              disabled={actualizarServicio.isPending}
            >
              {actualizarServicio.isPending
                ? "Guardando..."
                : desactivando
                  ? "Desactivar servicio"
                  : "Activar servicio"}
            </Button>
          </div>
        </div>
      ) : null}
    </Dialog>
  );
}

"use client";

import { useActualizarServicio } from "../hooks/use-servicios";
import { ApiError } from "@/shared/presentation/api-client";
import { toast } from "@/shared/presentation/ui/toast";
import { AlertDialog } from "./alert-dialog-servicio";
import { useCatalogo } from "./catalogo-provider";
import { ActionButton, Spinner } from "./ui-primitivos-servicios";

export function ModalConfirmarEstadoServicio() {
  const {
    state: { servicioEstado },
    actions: { cerrarCambioEstado },
  } = useCatalogo();

  const actualizarServicio = useActualizarServicio();
  const desactivando = servicioEstado?.activo ?? false;
  const pending = actualizarServicio.isPending;

  async function handleConfirmar() {
    if (!servicioEstado) return;
    const siguienteEstado = !servicioEstado.activo;
    try {
      await actualizarServicio.mutateAsync({
        id: servicioEstado.id,
        input: { activo: siguienteEstado },
      });
      toast.success(
        siguienteEstado
          ? `Servicio "${servicioEstado.nombre}" activado`
          : `Servicio "${servicioEstado.nombre}" desactivado`,
      );
      cerrarCambioEstado();
    } catch (error) {
      toast.error(
        error instanceof ApiError
          ? error.message
          : "No pudimos actualizar el estado del servicio. Intenta de nuevo.",
      );
    }
  }

  return (
    <AlertDialog.Root
      size="sm"
      open={servicioEstado !== null}
      onClose={cerrarCambioEstado}
      closeDisabled={pending}
    >
      {servicioEstado ? (
        <>
          <AlertDialog.Header>
            <AlertDialog.Title>
              {desactivando ? "Desactivar servicio" : "Activar servicio"}
            </AlertDialog.Title>
            <AlertDialog.Description>
              {desactivando
                ? `¿Seguro que deseas desactivar "${servicioEstado.nombre}"?`
                : `¿Deseas activar nuevamente "${servicioEstado.nombre}"?`}
            </AlertDialog.Description>
          </AlertDialog.Header>

          <AlertDialog.Body>
            <p className="text-sm leading-relaxed text-muted-foreground">
              {desactivando
                ? "Dejará de aparecer disponible al programar nuevas citas, pero se conservará en el historial."
                : "Volverá a estar disponible para programar nuevas citas."}
            </p>
          </AlertDialog.Body>

          <AlertDialog.Footer>
            <ActionButton
              type="button"
              variant="outline"
              onClick={cerrarCambioEstado}
              disabled={pending}
              className="w-full sm:w-auto"
            >
              Cancelar
            </ActionButton>
            <ActionButton
              type="button"
              variant={desactivando ? "destructive" : "primary"}
              onClick={() => {
                void handleConfirmar();
              }}
              disabled={pending}
              className="w-full sm:w-auto"
            >
              {pending ? <Spinner data-icon="inline-start" /> : null}
              <span>
                {pending
                  ? "Guardando..."
                  : desactivando
                    ? "Desactivar servicio"
                    : "Activar servicio"}
              </span>
            </ActionButton>
          </AlertDialog.Footer>
        </>
      ) : null}
    </AlertDialog.Root>
  );
}

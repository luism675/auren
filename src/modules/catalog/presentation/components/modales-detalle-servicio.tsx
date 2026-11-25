"use client";

import { Pencil } from "lucide-react";
import type { ServicioDto } from "../../contracts";
import { useActualizarServicio } from "../hooks/use-servicios";
import { ApiError } from "@/shared/presentation/api-client";
import { formatRangoM2 } from "@/shared/presentation/format";
import { Badge } from "@/shared/presentation/ui/badge";
import { Button } from "@/shared/presentation/ui/button";
import { Dialog } from "@/shared/presentation/ui/dialog";
import { toast } from "@/shared/presentation/ui/toast";

export function ModalDetalleServicio({
  servicio,
  onClose,
  onEditar,
}: {
  servicio: ServicioDto | null;
  onClose: () => void;
  onEditar: (s: ServicioDto) => void;
}) {
  const detalles = servicio
    ? [
        {
          label: "Tarifa por m²",
          valor: formatRangoM2(servicio.precioMinM2, servicio.precioMaxM2),
          tabular: true,
          span: false,
        },
        {
          label: "Frecuencia de refuerzo",
          valor:
            servicio.frecuenciaRefuerzoDias !== null
              ? `Cada ${servicio.frecuenciaRefuerzoDias} días`
              : "Sin frecuencia",
          tabular: true,
          span: false,
        },
        {
          label: "Certificado sanitario",
          valor: servicio.requiereCertificado
            ? "Obligatorio al finalizar la orden de servicio"
            : "Opcional según solicitud del cliente",
          tabular: false,
          span: true,
        },
      ]
    : [];

  return (
    <Dialog
      open={servicio !== null}
      onClose={onClose}
      title={servicio?.nombre ?? "Detalle del servicio"}
      description="Información operativa y condiciones configuradas en el catálogo."
    >
      {servicio ? (
        <div className="space-y-5">
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant={servicio.activo ? "success" : "neutral"} dot>
              {servicio.activo ? "Activo" : "Inactivo"}
            </Badge>
            <Badge variant={servicio.requiereCertificado ? "info" : "neutral"}>
              {servicio.requiereCertificado ? "Requiere certificado" : "Certificado opcional"}
            </Badge>
          </div>
          <div className="space-y-1">
            <p className="text-xs font-medium text-muted-foreground">Descripción</p>
            <p className="text-sm leading-relaxed text-foreground">
              {servicio.descripcion ?? "Sin descripción registrada."}
            </p>
          </div>
          <dl className="grid gap-3 rounded-xl border border-border bg-surface-subtle/45 p-4 sm:grid-cols-2">
            {detalles.map((d) => (
              <div key={d.label} className={d.span ? "space-y-0.5 sm:col-span-2" : "space-y-0.5"}>
                <dt className="text-xs text-muted-foreground">{d.label}</dt>
                <dd
                  className={
                    d.tabular
                      ? "text-sm font-semibold text-foreground tabular-nums"
                      : "text-sm font-medium text-foreground"
                  }
                >
                  {d.valor}
                </dd>
              </div>
            ))}
          </dl>
          <div className="flex flex-col-reverse gap-2.5 border-t border-border pt-4 sm:flex-row sm:justify-end">
            <Button type="button" variant="outline" onClick={onClose}>
              Cerrar
            </Button>
            <Button type="button" onClick={() => onEditar(servicio)}>
              <Pencil className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>Editar servicio</span>
            </Button>
          </div>
        </div>
      ) : null}
    </Dialog>
  );
}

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
        <div className="space-y-5">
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

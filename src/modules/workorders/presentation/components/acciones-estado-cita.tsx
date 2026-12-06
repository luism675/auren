"use client";

import { useState } from "react";
import {
  AlertTriangle,
  CalendarCheck,
  CalendarClock,
  CheckCircle2,
  FileCheck2,
  Play,
  XCircle,
} from "lucide-react";
import { ApiError } from "@/shared/presentation/api-client";
import { toast } from "@/shared/presentation/ui/toast";
import type { OrdenListaDto } from "../../contracts";
import {
  useCancelarOrden,
  useFinalizarOrden,
  useIniciarOrden,
  useProgramarOrden,
  useReprogramarOrden,
} from "../hooks/use-ordenes";
import { isoToBogotaInput } from "../lib/fecha-input";
import {
  PanelCancelarCita,
  PanelFechaCita,
  PanelFinalizarCita,
} from "./paneles-accion-cita";
import { ActionButton } from "./ui-primitivos-citas";

type PanelActivo = null | "confirmar" | "reprogramar" | "finalizar" | "cancelar";

function extraerMensajeError(err: unknown, fallback: string): string {
  return err instanceof ApiError ? err.message : fallback;
}

export function AccionesEstadoCita({
  orden,
  onIrAEditar,
}: {
  orden: OrdenListaDto;
  onIrAEditar?: () => void;
}) {
  const [panel, setPanel] = useState<PanelActivo>(null);
  const [fechaInput, setFechaInput] = useState(() => isoToBogotaInput(orden.fechaProgramada));
  const [observacionFinal, setObservacionFinal] = useState("");
  const [errorFecha, setErrorFecha] = useState<string | null>(null);

  const programar = useProgramarOrden();
  const reprogramar = useReprogramarOrden();
  const iniciar = useIniciarOrden();
  const finalizar = useFinalizarOrden();
  const cancelar = useCancelarOrden();

  const bloqueado =
    programar.isPending ||
    reprogramar.isPending ||
    iniciar.isPending ||
    finalizar.isPending ||
    cancelar.isPending;

  function abrirPanelFecha(tipo: "confirmar" | "reprogramar") {
    setFechaInput(isoToBogotaInput(orden.fechaProgramada));
    setErrorFecha(null);
    setPanel((prev) => (prev === tipo ? null : tipo));
  }

  async function handleConfirmarFecha() {
    if (!fechaInput.trim()) {
      setErrorFecha(panel === "confirmar" ? "Ingresa fecha y hora para confirmar la cita" : "Ingresa la nueva fecha y hora");
      return;
    }
    const esConfirmar = panel === "confirmar";
    try {
      if (esConfirmar) {
        await programar.mutateAsync({ id: orden.id, input: { fechaProgramada: fechaInput } });
        toast.success("Cita confirmada");
      } else {
        await reprogramar.mutateAsync({ id: orden.id, input: { fechaProgramada: fechaInput } });
        toast.success("Cita reprogramada");
      }
      setPanel(null);
    } catch (err) {
      toast.error(extraerMensajeError(err, "No pudimos actualizar la programación. Intenta de nuevo."));
    }
  }

  async function handleIniciar() {
    try {
      await iniciar.mutateAsync(orden.id);
      toast.success("Servicio iniciado");
      setPanel(null);
    } catch (err) {
      toast.error(extraerMensajeError(err, "No pudimos iniciar el servicio. Intenta de nuevo."));
    }
  }

  async function handleFinalizar() {
    try {
      await finalizar.mutateAsync({
        id: orden.id,
        input: { observacionFinal: observacionFinal.trim() || undefined },
      });
      toast.success("Servicio finalizado y enviado a Contabilidad");
      setPanel(null);
    } catch (err) {
      toast.error(extraerMensajeError(err, "No pudimos finalizar el servicio. Intenta de nuevo."));
    }
  }

  async function handleCancelar() {
    try {
      await cancelar.mutateAsync(orden.id);
      toast.success("Cita cancelada");
      setPanel(null);
    } catch (err) {
      toast.error(extraerMensajeError(err, "No pudimos cancelar la cita. Intenta de nuevo."));
    }
  }

  if (orden.estado === "COMPLETADA") {
    return (
      <section className="flex flex-col gap-2.5 rounded-xl border border-success/25 bg-success-soft/50 p-3.5">
        <div className="flex items-center gap-2 text-xs font-semibold text-success">
          <FileCheck2 className="size-4 shrink-0" aria-hidden="true" />
          <span>Servicio completado</span>
        </div>
        {orden.observacionFinal?.trim() ? (
          <div className="space-y-1">
            <p className="text-xs font-medium text-muted-foreground">Observación final</p>
            <p className="text-sm leading-relaxed text-foreground wrap-anywhere">{orden.observacionFinal}</p>
          </div>
        ) : (
          <p className="text-xs text-muted-foreground">
            Sin observación final registrada al cierre del servicio.
          </p>
        )}
      </section>
    );
  }

  if (orden.estado === "CANCELADA") {
    return (
      <section className="flex items-center gap-2 rounded-xl border border-border bg-muted/40 p-3.5 text-xs text-muted-foreground">
        <XCircle className="size-4 shrink-0 text-destructive" aria-hidden="true" />
        <span>Esta cita fue cancelada y no admite cambios de estado.</span>
      </section>
    );
  }

  const sinTecnico = !orden.tecnico;
  const esConfirmadaOReprogramada = orden.estado === "CONFIRMADA" || orden.estado === "REPROGRAMADA";

  return (
    <section className="flex flex-col gap-3 rounded-xl border border-border bg-surface-subtle/50 p-3.5">
      <h3 className="text-xs font-medium tracking-wide text-muted-foreground uppercase">
        Acciones de la cita
      </h3>

      {esConfirmadaOReprogramada && sinTecnico ? (
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-warning/35 bg-warning-soft/60 px-3 py-2 text-xs text-warning">
          <div className="flex items-center gap-2">
            <AlertTriangle className="size-3.5 shrink-0" aria-hidden="true" />
            <span>Asigna un técnico en «Editar cita / pago» antes de iniciar el servicio.</span>
          </div>
          {onIrAEditar ? (
            <button
              type="button"
              onClick={onIrAEditar}
              className="cursor-pointer font-semibold underline underline-offset-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              Asignar ahora
            </button>
          ) : null}
        </div>
      ) : null}

      <div className="flex flex-wrap gap-2">
        {orden.estado === "POR_CONFIRMAR" ? (
          <ActionButton type="button" variant="primary" size="sm" disabled={bloqueado} onClick={() => abrirPanelFecha("confirmar")}>
            <CalendarCheck aria-hidden="true" />
            <span>Confirmar cita</span>
          </ActionButton>
        ) : null}

        {esConfirmadaOReprogramada ? (
          <>
            <ActionButton type="button" variant="primary" size="sm" disabled={bloqueado || sinTecnico} onClick={() => void handleIniciar()}>
              <Play aria-hidden="true" />
              <span>{iniciar.isPending ? "Iniciando..." : "Iniciar servicio"}</span>
            </ActionButton>
            <ActionButton type="button" variant="outline" size="sm" disabled={bloqueado} onClick={() => abrirPanelFecha("reprogramar")}>
              <CalendarClock aria-hidden="true" />
              <span>Reprogramar</span>
            </ActionButton>
          </>
        ) : null}

        {orden.estado === "POR_CONFIRMAR" || esConfirmadaOReprogramada ? (
          <ActionButton
            type="button"
            variant="outline"
            size="sm"
            disabled={bloqueado}
            onClick={() => setPanel((p) => (p === "cancelar" ? null : "cancelar"))}
            className="text-destructive hover:border-destructive/40 hover:bg-destructive-soft"
          >
            <XCircle aria-hidden="true" />
            <span>Cancelar cita</span>
          </ActionButton>
        ) : null}

        {orden.estado === "EN_EJECUCION" ? (
          <ActionButton type="button" variant="primary" size="sm" disabled={bloqueado} onClick={() => setPanel((p) => (p === "finalizar" ? null : "finalizar"))}>
            <CheckCircle2 aria-hidden="true" />
            <span>Finalizar servicio</span>
          </ActionButton>
        ) : null}
      </div>

      {panel === "confirmar" || panel === "reprogramar" ? (
        <PanelFechaCita
          modo={panel}
          fechaInput={fechaInput}
          errorFecha={errorFecha}
          bloqueado={bloqueado}
          isPending={panel === "confirmar" ? programar.isPending : reprogramar.isPending}
          onChangeFecha={(val) => {
            setFechaInput(val);
            setErrorFecha(null);
          }}
          onConfirmar={() => void handleConfirmarFecha()}
          onCerrar={() => setPanel(null)}
        />
      ) : null}

      {panel === "finalizar" ? (
        <PanelFinalizarCita
          observacionFinal={observacionFinal}
          bloqueado={bloqueado}
          isPending={finalizar.isPending}
          onChangeObservacion={setObservacionFinal}
          onConfirmar={() => void handleFinalizar()}
          onVolver={() => setPanel(null)}
        />
      ) : null}

      {panel === "cancelar" ? (
        <PanelCancelarCita
          numero={orden.numero}
          clienteNombre={orden.cliente.nombre}
          bloqueado={bloqueado}
          isPending={cancelar.isPending}
          onConfirmar={() => void handleCancelar()}
          onVolver={() => setPanel(null)}
        />
      ) : null}
    </section>
  );
}

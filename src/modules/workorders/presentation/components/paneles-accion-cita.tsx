"use client";

import { Input } from "@/shared/presentation/ui/input";
import { Label } from "@/shared/presentation/ui/label";
import { Textarea } from "@/shared/presentation/ui/textarea";
import { ActionButton } from "./ui-primitivos-citas";

export function PanelFechaCita({
  modo,
  fechaInput,
  errorFecha,
  bloqueado,
  isPending,
  onChangeFecha,
  onConfirmar,
  onCerrar,
}: {
  modo: "confirmar" | "reprogramar";
  fechaInput: string;
  errorFecha: string | null;
  bloqueado: boolean;
  isPending: boolean;
  onChangeFecha: (valor: string) => void;
  onConfirmar: () => void;
  onCerrar: () => void;
}) {
  return (
    <div className="space-y-3 rounded-xl border border-border bg-card p-3">
      <div className="space-y-1.5">
        <Label htmlFor="accion-fecha-cita">
          {modo === "confirmar" ? "Fecha y hora programada" : "Nueva fecha y hora"}
        </Label>
        <Input
          id="accion-fecha-cita"
          type="datetime-local"
          value={fechaInput}
          aria-invalid={Boolean(errorFecha)}
          onChange={(e) => onChangeFecha(e.target.value)}
        />
        {errorFecha ? <p className="text-xs text-destructive">{errorFecha}</p> : null}
      </div>
      <div className="flex flex-wrap items-center justify-end gap-2">
        <ActionButton type="button" variant="ghost" size="sm" disabled={bloqueado} onClick={onCerrar}>
          Cerrar
        </ActionButton>
        <ActionButton type="button" variant="primary" size="sm" disabled={bloqueado} onClick={onConfirmar}>
          {modo === "confirmar"
            ? isPending
              ? "Confirmando..."
              : "Confirmar fecha"
            : isPending
              ? "Guardando..."
              : "Guardar nueva fecha"}
        </ActionButton>
      </div>
    </div>
  );
}

export function PanelFinalizarCita({
  observacionFinal,
  bloqueado,
  isPending,
  onChangeObservacion,
  onConfirmar,
  onVolver,
}: {
  observacionFinal: string;
  bloqueado: boolean;
  isPending: boolean;
  onChangeObservacion: (valor: string) => void;
  onConfirmar: () => void;
  onVolver: () => void;
}) {
  return (
    <div className="space-y-3 rounded-xl border border-border bg-card p-3">
      <p className="text-xs text-muted-foreground">
        La cita quedará marcada como completada y pasará automáticamente a Contabilidad para gestionar su cobro.
      </p>
      <div className="space-y-1.5">
        <Label htmlFor="accion-observacion-final">Observación final (opcional)</Label>
        <Textarea
          id="accion-observacion-final"
          rows={3}
          maxLength={2000}
          placeholder="Novedades del tratamiento, recomendaciones al cliente o áreas atendidas..."
          value={observacionFinal}
          onChange={(e) => onChangeObservacion(e.target.value)}
        />
      </div>
      <div className="flex flex-wrap items-center justify-end gap-2">
        <ActionButton type="button" variant="ghost" size="sm" disabled={bloqueado} onClick={onVolver}>
          Volver
        </ActionButton>
        <ActionButton type="button" variant="primary" size="sm" disabled={bloqueado} onClick={onConfirmar}>
          {isPending ? "Finalizando..." : "Confirmar finalización"}
        </ActionButton>
      </div>
    </div>
  );
}

export function PanelCancelarCita({
  numero,
  clienteNombre,
  bloqueado,
  isPending,
  onConfirmar,
  onVolver,
}: {
  numero: number;
  clienteNombre: string;
  bloqueado: boolean;
  isPending: boolean;
  onConfirmar: () => void;
  onVolver: () => void;
}) {
  return (
    <div className="space-y-3 rounded-xl border border-destructive/30 bg-destructive-soft/40 p-3">
      <p className="text-xs font-medium text-foreground">
        ¿Confirmas cancelar la cita #{numero} de {clienteNombre}? Esta acción no se puede deshacer.
      </p>
      <div className="flex flex-wrap items-center justify-end gap-2">
        <ActionButton type="button" variant="ghost" size="sm" disabled={bloqueado} onClick={onVolver}>
          Volver
        </ActionButton>
        <ActionButton type="button" variant="destructive" size="sm" disabled={bloqueado} onClick={onConfirmar}>
          {isPending ? "Cancelando..." : "Sí, cancelar cita"}
        </ActionButton>
      </div>
    </div>
  );
}

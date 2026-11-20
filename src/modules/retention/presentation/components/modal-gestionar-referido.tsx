"use client";

import type { ReactNode } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm, type FieldPath } from "react-hook-form";
import { MessageCircle } from "lucide-react";
import {
  actualizarReferidoSchema,
  ESTADOS_REFERIDO,
  type ActualizarReferidoInput,
  type ReferidoDto,
} from "../../contracts";
import { useActualizarReferido } from "../hooks/use-retencion";
import { etiquetaEstadoReferido } from "./badge-estado-referido";
import { ApiError } from "@/shared/presentation/api-client";
import { whatsappUrl } from "@/shared/presentation/format";
import { Button } from "@/shared/presentation/ui/button";
import { Dialog } from "@/shared/presentation/ui/dialog";
import { Label } from "@/shared/presentation/ui/label";
import { Select } from "@/shared/presentation/ui/select";
import { Textarea } from "@/shared/presentation/ui/textarea";
import { toast } from "@/shared/presentation/ui/toast";

const CAMPOS_VALIDOS = new Set(["estado", "recompensaEntregada", "notas"]);

function describedBy(id: string, hasError: boolean, hasHint = false): string | undefined {
  if (!hasError && !hasHint) return undefined;
  return [hasHint ? `${id}-hint` : "", hasError ? `${id}-error` : ""].filter(Boolean).join(" ");
}

function Campo({
  id,
  label,
  error,
  children,
}: {
  id: string;
  label: string;
  error?: string;
  children: ReactNode;
}) {
  return (
    <div className="space-y-1.5">
      <Label htmlFor={id}>{label}</Label>
      {children}
      {error ? (
        <p id={`${id}-error`} role="alert" className="text-xs text-destructive">
          {error}
        </p>
      ) : null}
    </div>
  );
}

function FormularioReferido({
  referido,
  onClose,
}: {
  referido: ReferidoDto;
  onClose: () => void;
}) {
  const actualizarReferido = useActualizarReferido();
  const waHref = whatsappUrl(referido.telefono);

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm<ActualizarReferidoInput>({
    resolver: zodResolver(actualizarReferidoSchema),
    mode: "onTouched",
    defaultValues: {
      estado: referido.estado,
      recompensaEntregada: referido.recompensaEntregada,
      notas: referido.notas ?? "",
    },
  });

  async function onSubmit(values: ActualizarReferidoInput) {
    try {
      await actualizarReferido.mutateAsync({ id: referido.id, input: values });
      toast.success("Referido actualizado");
      onClose();
    } catch (error) {
      if (error instanceof ApiError) {
        for (const detail of error.details ?? []) {
          if (detail.path && CAMPOS_VALIDOS.has(detail.path)) {
            setError(detail.path as FieldPath<ActualizarReferidoInput>, {
              message: detail.message,
            });
          }
        }
        toast.error(error.message);
        return;
      }
      toast.error("No pudimos actualizar el referido. Revisa tu conexión e intenta de nuevo.");
    }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border bg-surface-subtle/45 px-4 py-3">
        <div className="min-w-0 space-y-0.5">
          <p className="truncate text-sm font-semibold text-foreground">{referido.nombre}</p>
          <p className="truncate text-xs text-muted-foreground">
            Recomendado por {referido.referidorNombre} ·{" "}
            <span className="font-mono">{referido.referidorCodigo}</span>
          </p>
        </div>
        {waHref !== "#" ? (
          <a
            href={waHref}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`Escribir por WhatsApp a ${referido.nombre}`}
            className="inline-flex items-center gap-1.5 rounded-lg text-xs font-medium text-success transition-colors duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <MessageCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span className="tabular-nums">{referido.telefono}</span>
          </a>
        ) : (
          <span className="text-xs tabular-nums text-muted-foreground">{referido.telefono}</span>
        )}
      </div>

      <Campo id="referido-estado" label="Estado del referido" error={errors.estado?.message}>
        <Select
          id="referido-estado"
          aria-invalid={Boolean(errors.estado)}
          aria-describedby={describedBy("referido-estado", Boolean(errors.estado))}
          {...register("estado")}
        >
          {ESTADOS_REFERIDO.map((estado) => (
            <option key={estado} value={estado}>
              {etiquetaEstadoReferido(estado)}
            </option>
          ))}
        </Select>
      </Campo>

      <div className="space-y-1.5">
        <div className="flex items-start gap-3 rounded-xl border border-border bg-surface-subtle/50 p-3.5">
          <input
            id="referido-recompensa"
            type="checkbox"
            aria-invalid={Boolean(errors.recompensaEntregada)}
            aria-describedby={describedBy("referido-recompensa", Boolean(errors.recompensaEntregada), true)}
            className="mt-0.5 h-4 w-4 shrink-0 cursor-pointer rounded border-input accent-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
            {...register("recompensaEntregada")}
          />
          <div className="space-y-0.5">
            <Label htmlFor="referido-recompensa" className="cursor-pointer font-medium">
              Recompensa entregada al cliente referidor
            </Label>
            <p id="referido-recompensa-hint" className="text-xs text-muted-foreground">
              Marca esta casilla cuando ya se haya aplicado el beneficio a {referido.referidorNombre}.
            </p>
          </div>
        </div>
        {errors.recompensaEntregada ? (
          <p id="referido-recompensa-error" role="alert" className="text-xs text-destructive">
            {errors.recompensaEntregada.message}
          </p>
        ) : null}
      </div>

      <Campo id="referido-notas" label="Notas de seguimiento (opcional)" error={errors.notas?.message}>
        <Textarea
          id="referido-notas"
          rows={3}
          placeholder="Ej. Se envió cotización por WhatsApp, responde el viernes."
          aria-invalid={Boolean(errors.notas)}
          aria-describedby={describedBy("referido-notas", Boolean(errors.notas))}
          {...register("notas")}
        />
      </Campo>

      <div className="flex flex-col-reverse gap-2.5 border-t border-border pt-4 sm:flex-row sm:justify-end">
        <Button type="button" variant="outline" onClick={onClose} disabled={actualizarReferido.isPending}>
          Cancelar
        </Button>
        <Button type="submit" disabled={actualizarReferido.isPending}>
          {actualizarReferido.isPending ? "Guardando..." : "Guardar cambios"}
        </Button>
      </div>
    </form>
  );
}

export function ModalGestionarReferido({
  referido,
  onClose,
}: {
  referido: ReferidoDto | null;
  onClose: () => void;
}) {
  return (
    <Dialog
      open={referido !== null}
      onClose={onClose}
      size="md"
      title={referido ? `Gestionar referido · ${referido.nombre}` : "Gestionar referido"}
      description="Actualiza el avance comercial, el estado de la recompensa y las notas."
    >
      {referido ? (
        <FormularioReferido key={referido.id} referido={referido} onClose={onClose} />
      ) : null}
    </Dialog>
  );
}

"use client";

import type { ReactNode } from "react";
import { useForm, type FieldPath } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  solicitarServicioPortalSchema,
  type PortalSedeDto,
  type PortalServicioDisponibleDto,
  type SolicitarServicioPortalInput,
} from "../../contracts";
import { useSolicitarServicioPortal } from "../hooks/use-portal";
import { ApiError } from "@/shared/presentation/api-client";
import { formatRangoM2 } from "@/shared/presentation/format";
import { Button } from "@/shared/presentation/ui/button";
import { Dialog } from "@/shared/presentation/ui/dialog";
import { Input } from "@/shared/presentation/ui/input";
import { Label } from "@/shared/presentation/ui/label";
import { Select } from "@/shared/presentation/ui/select";
import { Textarea } from "@/shared/presentation/ui/textarea";
import { toast } from "@/shared/presentation/ui/toast";

const HEX_COLOR_REGEX = /^#[0-9A-Fa-f]{6}$/;
const COLOR_DEFAULT = "#0F3D2E";
const CAMPOS_SOLICITUD = new Set<string>(["sedeId", "servicioId", "fechaPreferida", "notas"]);

function resolverColor(color: string): string {
  const limpio = color.trim();
  return HEX_COLOR_REGEX.test(limpio) ? limpio : COLOR_DEFAULT;
}

function esColorClaro(hex: string): boolean {
  const r = Number.parseInt(hex.slice(1, 3), 16) / 255;
  const g = Number.parseInt(hex.slice(3, 5), 16) / 255;
  const b = Number.parseInt(hex.slice(5, 7), 16) / 255;
  return 0.2126 * r + 0.7152 * g + 0.0722 * b > 0.62;
}

function fechaHoyBogota(): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "America/Bogota",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());
}

function Campo({ id, label, hint, error, children }: { id: string; label: string; hint?: string; error?: string; children: ReactNode }) {
  return (
    <div className="space-y-1.5">
      <Label htmlFor={id}>{label}</Label>
      {children}
      {hint ? <p id={`${id}-hint`} className="text-xs text-muted-foreground">{hint}</p> : null}
      {error ? <p id={`${id}-error`} role="alert" className="text-xs text-destructive">{error}</p> : null}
    </div>
  );
}

export interface ModalSolicitudPortalProps {
  open: boolean;
  token: string;
  sedes: PortalSedeDto[];
  servicios: PortalServicioDisponibleDto[];
  colorPrimario: string;
  /** Sede y servicio ya elegidos al pedir otra fecha para una visita recomendada. */
  inicial?: { sedeId: string; servicioId: string } | null;
  onClose: () => void;
}

function FormularioSolicitudPortal({ token, sedes, servicios, colorPrimario, inicial, onClose }: Omit<ModalSolicitudPortalProps, "open">) {
  const solicitarServicio = useSolicitarServicioPortal(token);
  const colorActivo = resolverColor(colorPrimario);
  const textoContraste = esColorClaro(colorActivo) ? "#111A16" : "#FFFFFF";
  const minFecha = fechaHoyBogota();

  const { register, handleSubmit, setError, formState: { errors } } = useForm<SolicitarServicioPortalInput>({
    resolver: zodResolver(solicitarServicioPortalSchema),
    mode: "onTouched",
    defaultValues: {
      sedeId:
        sedes.find((s) => s.id === inicial?.sedeId)?.id ??
        (sedes.length === 1 ? (sedes[0]?.id ?? "") : ""),
      servicioId: servicios.find((s) => s.id === inicial?.servicioId)?.id ?? "",
      fechaPreferida: "",
      notas: "",
    },
  });

  async function onSubmit(values: SolicitarServicioPortalInput) {
    try {
      const res = await solicitarServicio.mutateAsync(values);
      toast.success(res.mensaje || "Su solicitud fue registrada correctamente");
      onClose();
    } catch (error) {
      if (error instanceof ApiError) {
        for (const detail of error.details ?? []) {
          if (detail.path && CAMPOS_SOLICITUD.has(detail.path)) {
            setError(detail.path as FieldPath<SolicitarServicioPortalInput>, { message: detail.message });
          }
        }
        toast.error(error.message);
        return;
      }
      toast.error("No pudimos enviar su solicitud. Revise su conexión e intente nuevamente.");
    }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
      <Campo id="solicitud-sede" label="Dirección de la visita" error={errors.sedeId?.message}>
        <Select id="solicitud-sede" className="min-h-11 text-base sm:text-sm" aria-invalid={Boolean(errors.sedeId)} aria-describedby={errors.sedeId ? "solicitud-sede-error" : undefined} {...register("sedeId")}>
          <option value="">Seleccione una dirección</option>
          {sedes.map((sede) => (
            <option key={sede.id} value={sede.id}>
              {sede.nombre ? `${sede.nombre} — ${sede.direccion} (${sede.municipio})` : `${sede.direccion} (${sede.municipio})`}
            </option>
          ))}
        </Select>
      </Campo>

      <Campo id="solicitud-servicio" label="Servicio que necesita" error={errors.servicioId?.message}>
        <Select id="solicitud-servicio" className="min-h-11 text-base sm:text-sm" aria-invalid={Boolean(errors.servicioId)} aria-describedby={errors.servicioId ? "solicitud-servicio-error" : undefined} {...register("servicioId")}>
          <option value="">Seleccione un servicio</option>
          {servicios.map((servicio) => (
            <option key={servicio.id} value={servicio.id}>
              {servicio.nombre} — {formatRangoM2(servicio.precioMinM2, servicio.precioMaxM2)}
            </option>
          ))}
        </Select>
      </Campo>

      <Campo id="solicitud-fecha" label="Fecha preferida (opcional)" hint="Nuestro equipo confirmará con usted la fecha y hora exacta de la visita." error={errors.fechaPreferida?.message}>
        <Input id="solicitud-fecha" type="date" min={minFecha} className="min-h-11 text-base sm:text-sm" aria-invalid={Boolean(errors.fechaPreferida)} aria-describedby={errors.fechaPreferida ? "solicitud-fecha-error" : "solicitud-fecha-hint"} {...register("fechaPreferida")} />
      </Campo>

      <Campo id="solicitud-notas" label="Indicaciones adicionales (opcional)" error={errors.notas?.message}>
        <Textarea id="solicitud-notas" rows={3} className="text-base sm:text-sm" placeholder="Ej. Horario preferido en la mañana, acceso por portería o detalle de la situación..." aria-invalid={Boolean(errors.notas)} aria-describedby={errors.notas ? "solicitud-notas-error" : undefined} {...register("notas")} />
      </Campo>

      <div className="flex flex-col-reverse gap-2.5 border-t border-border pt-4 sm:flex-row sm:justify-end">
        <Button type="button" variant="outline" onClick={onClose} disabled={solicitarServicio.isPending} className="min-h-11 touch-manipulation select-none">Cancelar</Button>
        <Button type="submit" disabled={solicitarServicio.isPending || sedes.length === 0} className="min-h-11 touch-manipulation select-none" style={{ backgroundColor: colorActivo, color: textoContraste }}>
          {solicitarServicio.isPending ? "Guardando..." : "Solicitar servicio"}
        </Button>
      </div>
    </form>
  );
}

export function ModalSolicitudPortal({ open, token, sedes, servicios, colorPrimario, inicial, onClose }: ModalSolicitudPortalProps) {
  return (
    <Dialog size="md" open={open} onClose={onClose} title={inicial ? "Pedir otra fecha" : "Solicitar nuevo servicio"} description={inicial ? "Elija la fecha que prefiera y nuestro equipo la confirmará con usted." : "Indíquenos el servicio y la dirección donde desea recibir la visita."}>
      <FormularioSolicitudPortal key={open ? "open" : "closed"} token={token} sedes={sedes} servicios={servicios} colorPrimario={colorPrimario} inicial={inicial} onClose={onClose} />
    </Dialog>
  );
}

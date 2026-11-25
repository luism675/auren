"use client";

import type { ReactNode } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm, type FieldPath } from "react-hook-form";
import { Calendar, CreditCard, MessageCircle, Wrench } from "lucide-react";
import {
  actualizarFacturaSchema,
  type ActualizarFacturaInput,
  type MovimientoCajaDto,
} from "../../contracts";
import { useActualizarFactura } from "../hooks/use-cobros";
import { BadgeEstadoCobro, etiquetaMetodoPago } from "./badge-estado-cobro";
import { BadgeEstadoOrden } from "@/modules/workorders/ui";
import { ApiError } from "@/shared/presentation/api-client";
import { formatCop, formatFechaHora, whatsappUrl } from "@/shared/presentation/format";
import { Button } from "@/shared/presentation/ui/button";
import { Dialog } from "@/shared/presentation/ui/dialog";
import { Input } from "@/shared/presentation/ui/input";
import { Label } from "@/shared/presentation/ui/label";
import { toast } from "@/shared/presentation/ui/toast";

function describedBy(id: string, hasError: boolean): string | undefined {
  return hasError ? `${id}-error` : undefined;
}

function DetalleDato({ icon, label, children }: { icon?: ReactNode; label: string; children: ReactNode }) {
  return (
    <div className="rounded-xl border border-border bg-card p-3.5">
      <dt className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground">{icon}<span>{label}</span></dt>
      <dd className="mt-1">{children}</dd>
    </div>
  );
}

function FormFacturaMovimiento({ movimiento }: { movimiento: MovimientoCajaDto }) {
  const actualizarFactura = useActualizarFactura();
  const { register, handleSubmit, setError, reset, formState: { errors } } = useForm<ActualizarFacturaInput>({
    resolver: zodResolver(actualizarFacturaSchema),
    mode: "onTouched",
    defaultValues: { numeroFactura: movimiento.numeroFactura ?? "" },
  });

  async function onSubmit(values: ActualizarFacturaInput) {
    try {
      const actualizado = await actualizarFactura.mutateAsync({ id: movimiento.cobroId ?? movimiento.id, input: values });
      reset({ numeroFactura: actualizado.numeroFactura ?? "" });
      toast.success("Número de factura guardado");
    } catch (error) {
      if (error instanceof ApiError) {
        for (const d of error.details ?? []) {
          if (d.path === "numeroFactura") setError(d.path as FieldPath<ActualizarFacturaInput>, { message: d.message });
        }
        toast.error(error.message);
        return;
      }
      toast.error("No pudimos guardar la factura. Revisa tu conexión e intenta de nuevo.");
    }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-2 rounded-xl border border-border bg-surface-subtle/35 p-3.5">
      <Label htmlFor="detalle-numero-factura">Número de factura</Label>
      <div className="flex flex-col gap-2 sm:flex-row sm:items-start">
        <div className="min-w-0 flex-1 space-y-1">
          <Input
            id="detalle-numero-factura" placeholder="Ej. FE-4825" className="font-mono"
            aria-invalid={Boolean(errors.numeroFactura)} aria-describedby={describedBy("detalle-numero-factura", Boolean(errors.numeroFactura))}
            {...register("numeroFactura")}
          />
          {errors.numeroFactura ? <p id="detalle-numero-factura-error" role="alert" className="text-xs text-destructive">{errors.numeroFactura.message}</p> : null}
        </div>
        <Button type="submit" variant="outline" disabled={actualizarFactura.isPending} className="shrink-0">
          {actualizarFactura.isPending ? "Guardando..." : "Guardar factura"}
        </Button>
      </div>
      {movimiento.estadoCaja === "PAGADO" ? (
        <p className="text-xs text-muted-foreground">El valor y el método de un cobro en caja no se modifican; aquí solo actualizas su factura.</p>
      ) : null}
    </form>
  );
}

export function ModalDetalleMovimiento({
  movimiento, onClose, onPasarAPago,
}: {
  movimiento: MovimientoCajaDto | null; onClose: () => void; onPasarAPago: (m: MovimientoCajaDto) => void;
}) {
  const waHref = movimiento ? whatsappUrl(movimiento.clienteTelefono) : "#";
  const puedePagar = movimiento?.estadoCaja === "PENDIENTE" || movimiento?.estadoCaja === "PARCIAL";

  return (
    <Dialog
      open={movimiento !== null}
      onClose={onClose}
      size="md"
      title={movimiento ? `Movimiento #${movimiento.ordenNumero}` : "Detalle del movimiento"}
      description={movimiento ? movimiento.clienteNombre : undefined}
    >
      {movimiento ? (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border bg-surface-subtle/45 px-4 py-3">
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-mono text-sm font-semibold text-foreground">#{movimiento.ordenNumero}</span>
              <BadgeEstadoOrden estado={movimiento.ordenEstado} />
              <BadgeEstadoCobro estado={movimiento.estadoCaja} />
            </div>
            <div className="text-right">
              <span className="text-base font-semibold tabular-nums text-foreground">{formatCop(movimiento.valor)}</span>
              {movimiento.estadoCaja === "PARCIAL" ? (
                <p className="text-xs text-muted-foreground tabular-nums">
                  Abonado {formatCop(movimiento.valorPagado)} · Saldo {formatCop(movimiento.saldoPendiente)}
                </p>
              ) : null}
            </div>
          </div>

          <dl className="grid gap-3 text-sm">
            <DetalleDato label="Cliente">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-semibold text-foreground">{movimiento.clienteNombre}</span>
                {waHref !== "#" ? (
                  <a
                    href={waHref} target="_blank" rel="noopener noreferrer"
                    aria-label={`Escribir por WhatsApp a ${movimiento.clienteNombre}`}
                    className="inline-flex items-center gap-1.5 rounded-lg text-xs font-medium text-success transition-colors hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    <MessageCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    <span className="tabular-nums">{movimiento.clienteTelefono}</span>
                    <span>· WhatsApp</span>
                  </a>
                ) : (
                  <span className="text-xs tabular-nums text-muted-foreground">{movimiento.clienteTelefono}</span>
                )}
              </div>
            </DetalleDato>

            <div className="grid gap-3 sm:grid-cols-2">
              <DetalleDato icon={<Wrench className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />} label="Servicio">
                <span className="font-medium text-foreground">{movimiento.servicioNombre}</span>
              </DetalleDato>
              <DetalleDato icon={<Calendar className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />} label="Fecha del servicio">
                <span className="font-medium text-foreground">{formatFechaHora(movimiento.fechaServicio)}</span>
              </DetalleDato>
              <DetalleDato icon={<CreditCard className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />} label="Método y referencia">
                <p className="font-medium text-foreground">{etiquetaMetodoPago(movimiento.metodo)}</p>
                <p className="text-xs text-muted-foreground">{movimiento.referencia ?? "Sin referencia"}</p>
              </DetalleDato>
              <DetalleDato label="Último abono / pago">
                <span className="font-medium text-foreground">
                  {movimiento.pagadoEn ? formatFechaHora(movimiento.pagadoEn) : movimiento.estadoCaja === "PENDIENTE" ? "Pendiente de cobro" : "Sin registrar"}
                </span>
              </DetalleDato>
            </div>
          </dl>

          {movimiento.estadoCaja !== "COTIZADO" ? (
            <FormFacturaMovimiento key={movimiento.id} movimiento={movimiento} />
          ) : (
            <p className="rounded-xl border border-border bg-surface-subtle/35 px-3.5 py-2.5 text-xs text-muted-foreground">
              Este servicio aún está cotizado. Cuando se complete la cita pasará a cartera por cobrar y podrás emitir factura o registrar su pago.
            </p>
          )}

          <div className="flex flex-col-reverse gap-2.5 border-t border-border pt-4 sm:flex-row sm:justify-end">
            <Button type="button" variant="outline" onClick={onClose}>Cerrar</Button>
            {puedePagar ? (
              <Button type="button" onClick={() => onPasarAPago(movimiento)}>
                {movimiento.estadoCaja === "PARCIAL" ? "Registrar abono" : "Registrar pago"}
              </Button>
            ) : null}
          </div>
        </div>
      ) : null}
    </Dialog>
  );
}

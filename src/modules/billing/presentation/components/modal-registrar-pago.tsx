"use client";

import type { ReactNode } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm, type FieldPath, type FieldValues, type UseFormSetError } from "react-hook-form";
import { Calendar, CreditCard, MessageCircle, Wrench } from "lucide-react";
import {
  actualizarFacturaSchema,
  METODOS_PAGO,
  registrarPagoSchema,
  type ActualizarFacturaInput,
  type MovimientoCajaDto,
  type RegistrarPagoInput,
} from "../../contracts";
import { useActualizarFactura, useRegistrarPago } from "../hooks/use-cobros";
import { BadgeEstadoCobro, etiquetaMetodoPago } from "./badge-estado-cobro";
import { BadgeEstadoOrden } from "@/modules/workorders/ui";
import { ApiError } from "@/shared/presentation/api-client";
import { formatCop, formatFechaHora, whatsappUrl } from "@/shared/presentation/format";
import { Button } from "@/shared/presentation/ui/button";
import { Dialog } from "@/shared/presentation/ui/dialog";
import { Input } from "@/shared/presentation/ui/input";
import { Label } from "@/shared/presentation/ui/label";
import { Select } from "@/shared/presentation/ui/select";
import { toast } from "@/shared/presentation/ui/toast";

const CAMPOS_PAGO = new Set(["metodo", "referencia", "numeroFactura", "pagadoEn"]);
const CAMPOS_FACTURA = new Set(["numeroFactura"]);

function describedBy(id: string, hasError: boolean, hasHint = false): string | undefined {
  if (!hasError && !hasHint) return undefined;
  return [hasHint ? `${id}-hint` : "", hasError ? `${id}-error` : ""].filter(Boolean).join(" ");
}

function manejarErrorApi<T extends FieldValues>(
  error: unknown, camposValidos: Set<string>, setError: UseFormSetError<T>, fallback: string,
) {
  if (error instanceof ApiError) {
    for (const detail of error.details ?? []) {
      if (detail.path && camposValidos.has(detail.path)) {
        setError(detail.path as FieldPath<T>, { message: detail.message });
      }
    }
    toast.error(error.message);
    return;
  }
  toast.error(fallback);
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

function DetalleDato({ icon, label, children }: { icon?: ReactNode; label: string; children: ReactNode }) {
  return (
    <div className="rounded-xl border border-border bg-card p-3.5">
      <dt className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground">{icon}<span>{label}</span></dt>
      <dd className="mt-1">{children}</dd>
    </div>
  );
}

function FormularioRegistrarPago({ movimiento, onClose }: { movimiento: MovimientoCajaDto; onClose: () => void }) {
  const registrarPago = useRegistrarPago();
  const { register, handleSubmit, setError, formState: { errors } } = useForm<RegistrarPagoInput>({
    resolver: zodResolver(registrarPagoSchema),
    mode: "onTouched",
    defaultValues: { metodo: "TRANSFERENCIA", referencia: "", numeroFactura: movimiento.numeroFactura ?? "", pagadoEn: "" },
  });

  async function onSubmit(values: RegistrarPagoInput) {
    try {
      await registrarPago.mutateAsync({ id: movimiento.cobroId ?? movimiento.id, input: values });
      toast.success("Pago registrado en caja");
      onClose();
    } catch (error) {
      manejarErrorApi(error, CAMPOS_PAGO, setError, "No pudimos registrar el pago. Revisa tu conexión e intenta de nuevo.");
    }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border bg-surface-subtle/45 px-4 py-3">
        <div className="min-w-0 space-y-0.5">
          <p className="font-mono text-xs font-semibold text-muted-foreground">#{movimiento.ordenNumero}</p>
          <p className="truncate text-sm font-semibold text-foreground">{movimiento.clienteNombre}</p>
          <p className="truncate text-xs text-muted-foreground">{movimiento.servicioNombre}</p>
        </div>
        <div className="text-right">
          <p className="text-xs text-muted-foreground">Total a recibir</p>
          <p className="text-lg font-semibold tabular-nums text-foreground">{formatCop(movimiento.valor)}</p>
        </div>
      </div>

      <Campo id="pago-metodo" label="Método de pago" error={errors.metodo?.message}>
        <Select id="pago-metodo" aria-invalid={Boolean(errors.metodo)} aria-describedby={describedBy("pago-metodo", Boolean(errors.metodo))} {...register("metodo")}>
          {METODOS_PAGO.map((m) => <option key={m} value={m}>{etiquetaMetodoPago(m)}</option>)}
        </Select>
      </Campo>

      <div className="grid gap-4 sm:grid-cols-2">
        <Campo id="pago-referencia" label="Referencia o comprobante (opcional)" error={errors.referencia?.message}>
          <Input id="pago-referencia" placeholder="Ej. TRF-908412" aria-invalid={Boolean(errors.referencia)} aria-describedby={describedBy("pago-referencia", Boolean(errors.referencia))} {...register("referencia")} />
        </Campo>
        <Campo id="pago-factura" label="Número de factura (opcional)" error={errors.numeroFactura?.message}>
          <Input id="pago-factura" placeholder="Ej. FE-4825" aria-invalid={Boolean(errors.numeroFactura)} aria-describedby={describedBy("pago-factura", Boolean(errors.numeroFactura))} {...register("numeroFactura")} />
        </Campo>
      </div>

      <Campo id="pago-fecha" label="Fecha y hora de pago (opcional)" hint="Si la dejas vacía, se registra con la hora actual." error={errors.pagadoEn?.message}>
        <Input id="pago-fecha" type="datetime-local" aria-invalid={Boolean(errors.pagadoEn)} aria-describedby={describedBy("pago-fecha", Boolean(errors.pagadoEn), true)} {...register("pagadoEn")} />
      </Campo>

      <div className="flex flex-col-reverse gap-2.5 border-t border-border pt-4 sm:flex-row sm:justify-end">
        <Button type="button" variant="outline" onClick={onClose} disabled={registrarPago.isPending}>Cancelar</Button>
        <Button type="submit" disabled={registrarPago.isPending}>{registrarPago.isPending ? "Guardando..." : "Registrar pago"}</Button>
      </div>
    </form>
  );
}

export function ModalRegistrarPago({ movimiento, onClose }: { movimiento: MovimientoCajaDto | null; onClose: () => void }) {
  return (
    <Dialog
      open={movimiento !== null}
      onClose={onClose}
      size="md"
      title={movimiento ? `Registrar pago · #${movimiento.ordenNumero}` : "Registrar pago"}
      description="Confirma el ingreso en caja para actualizar la cartera pendiente."
    >
      {movimiento ? <FormularioRegistrarPago key={movimiento.id} movimiento={movimiento} onClose={onClose} /> : null}
    </Dialog>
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
      manejarErrorApi(error, CAMPOS_FACTURA, setError, "No pudimos guardar la factura. Revisa tu conexión e intenta de nuevo.");
    }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-2 rounded-xl border border-border bg-surface-subtle/35 p-3.5">
      <Label htmlFor="detalle-numero-factura">Número de factura</Label>
      <div className="flex flex-col gap-2 sm:flex-row sm:items-start">
        <div className="min-w-0 flex-1 space-y-1">
          <Input
            id="detalle-numero-factura"
            placeholder="Ej. FE-4825"
            className="font-mono"
            aria-invalid={Boolean(errors.numeroFactura)}
            aria-describedby={describedBy("detalle-numero-factura", Boolean(errors.numeroFactura))}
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
            <span className="text-base font-semibold tabular-nums text-foreground">{formatCop(movimiento.valor)}</span>
          </div>

          <dl className="grid gap-3 text-sm">
            <DetalleDato label="Cliente">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-semibold text-foreground">{movimiento.clienteNombre}</span>
                {waHref !== "#" ? (
                  <a
                    href={waHref} target="_blank" rel="noopener noreferrer"
                    aria-label={`Escribir por WhatsApp a ${movimiento.clienteNombre}`}
                    className="inline-flex items-center gap-1.5 rounded-lg text-xs font-medium text-success transition-colors duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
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
              <DetalleDato label="Fecha de pago">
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
              Este servicio aún está cotizado. Cuando finalice la cita pasará a cartera por cobrar y podrás emitir factura o registrar su pago.
            </p>
          )}

          <div className="flex flex-col-reverse gap-2.5 border-t border-border pt-4 sm:flex-row sm:justify-end">
            <Button type="button" variant="outline" onClick={onClose}>Cerrar</Button>
            {movimiento.estadoCaja === "PENDIENTE" ? (
              <Button type="button" onClick={() => onPasarAPago(movimiento)}>Registrar pago</Button>
            ) : null}
          </div>
        </div>
      ) : null}
    </Dialog>
  );
}

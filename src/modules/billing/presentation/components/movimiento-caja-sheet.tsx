"use client";

import { useState } from "react";
import { CreditCard, Info } from "lucide-react";
import type { MovimientoCajaDto } from "../../contracts";
import { BadgeEstadoOrden } from "@/modules/workorders/ui";
import { formatCop, formatFechaHora } from "@/shared/presentation/format";
import { BadgeEstadoCobro, etiquetaMetodoPago } from "./badge-estado-cobro";
import { ContactoWhatsAppCaja } from "./celdas-caja";
import { useContabilidad } from "./contabilidad-provider";
import { FormularioFacturaMovimiento } from "./formulario-factura-movimiento";
import { FormularioRegistrarPago } from "./formulario-registrar-pago";
import { FormularioSubirFacturaFoto, FacturaFotoExistente } from "./formulario-subir-factura";
import { Sheet } from "./sheet-contabilidad";
import {
  ActionButton,
  Alert,
  AlertDescription,
  AlertTitle,
  Separator,
} from "./ui-primitivos-contabilidad";

function VistaDetalleMovimiento({
  movimiento,
  onPendingChange,
}: {
  movimiento: MovimientoCajaDto;
  onPendingChange: (pending: boolean) => void;
}) {
  const {
    actions: { cerrarSheet, pasarAPagoDesdeDetalle },
  } = useContabilidad();

  const puedePagar =
    movimiento.estadoCaja === "PENDIENTE" || movimiento.estadoCaja === "PARCIAL";

  return (
    <>
      <Sheet.Header>
        <div className="flex flex-wrap items-center gap-2">
          <span className="font-mono text-xs font-semibold text-muted-foreground">
            Orden #{movimiento.ordenNumero}
          </span>
          <BadgeEstadoOrden estado={movimiento.ordenEstado} />
          <BadgeEstadoCobro estado={movimiento.estadoCaja} />
        </div>
        <Sheet.Title>
          <span dir="auto">{movimiento.clienteNombre}</span>
        </Sheet.Title>
        <Sheet.Description>
          <span dir="auto">{movimiento.servicioNombre}</span>
        </Sheet.Description>
      </Sheet.Header>

      <Sheet.Body className="flex flex-col gap-5">
        <dl className="grid grid-cols-1 gap-x-6 gap-y-3 border-b border-border pb-4 sm:grid-cols-2">
          <div className="flex min-w-0 flex-col gap-1">
            <dt className="text-xs font-medium text-muted-foreground">Valor del servicio</dt>
            <dd className="text-xl font-semibold tracking-[-0.02em] text-foreground tabular-nums">
              {formatCop(movimiento.valor)}
            </dd>
          </div>

          {movimiento.estadoCaja === "PARCIAL" ? (
            <div className="flex min-w-0 flex-col gap-1">
              <dt className="text-xs font-medium text-muted-foreground">Balance parcial</dt>
              <dd className="text-sm text-foreground tabular-nums">
                <span className="font-semibold">Abonado {formatCop(movimiento.valorPagado)}</span>
                <span className="block text-xs text-muted-foreground">
                  Saldo pendiente {formatCop(movimiento.saldoPendiente)}
                </span>
              </dd>
            </div>
          ) : null}
        </dl>

        <dl className="grid grid-cols-1 gap-x-6 gap-y-4 sm:grid-cols-2">
          <div className="flex min-w-0 flex-col gap-1">
            <dt className="text-xs font-medium text-muted-foreground">Teléfono / WhatsApp</dt>
            <dd>
              <ContactoWhatsAppCaja
                nombre={movimiento.clienteNombre}
                telefono={movimiento.clienteTelefono}
              />
            </dd>
          </div>

          <div className="flex min-w-0 flex-col gap-1">
            <dt className="text-xs font-medium text-muted-foreground">Fecha del servicio</dt>
            <dd className="text-sm font-medium text-foreground tabular-nums">
              <time dateTime={movimiento.fechaServicio ?? undefined}>
                {formatFechaHora(movimiento.fechaServicio)}
              </time>
            </dd>
          </div>

          <div className="flex min-w-0 flex-col gap-1">
            <dt className="text-xs font-medium text-muted-foreground">Método y referencia</dt>
            <dd className="text-sm font-medium text-foreground">
              {movimiento.esPagoMixto ? "Pago mixto" : etiquetaMetodoPago(movimiento.metodo)}
              <span dir="auto" className="block text-xs font-normal text-muted-foreground wrap-anywhere">
                {movimiento.esPagoMixto
                  ? [...new Set(movimiento.abonos.map((a) => etiquetaMetodoPago(a.metodo)))].join(" + ")
                  : (movimiento.referencia ?? "Sin referencia")}
              </span>
            </dd>
          </div>

          <div className="flex min-w-0 flex-col gap-1">
            <dt className="text-xs font-medium text-muted-foreground">Último abono o pago</dt>
            <dd className="text-sm font-medium text-foreground tabular-nums">
              {movimiento.pagadoEn ? (
                <time dateTime={movimiento.pagadoEn}>{formatFechaHora(movimiento.pagadoEn)}</time>
              ) : movimiento.estadoCaja === "PENDIENTE" ? (
                "Pendiente de cobro"
              ) : (
                "Sin registrar"
              )}
            </dd>
          </div>
        </dl>

        {movimiento.abonos.length > 0 ? (
          <>
            <Separator />
            <div className="flex flex-col gap-2">
              <p className="text-xs font-medium text-muted-foreground">
                Abonos registrados ({movimiento.abonos.length})
              </p>
              <ul className="divide-y divide-border rounded-lg border border-border bg-muted/20">
                {movimiento.abonos.map((abono) => (
                  <li key={abono.id} className="flex items-center justify-between gap-3 px-3 py-2 text-xs">
                    <div className="min-w-0">
                      <span className="font-medium text-foreground">
                        {etiquetaMetodoPago(abono.metodo)}
                      </span>
                      {abono.referencia ? (
                        <span className="ml-2 font-mono text-muted-foreground">
                          {abono.referencia}
                        </span>
                      ) : null}
                      <span className="block text-[11px] text-muted-foreground tabular-nums">
                        {formatFechaHora(abono.pagadoEn)}
                      </span>
                    </div>
                    <span className="shrink-0 font-semibold text-foreground tabular-nums">
                      {formatCop(abono.monto)}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          </>
        ) : null}

        <Separator />

        {movimiento.estadoCaja !== "COTIZADO" ? (
          <>
            <FormularioFacturaMovimiento
              key={`factura-${movimiento.id}`}
              movimiento={movimiento}
              onPendingChange={onPendingChange}
            />

            <Separator />
            <FormularioSubirFacturaFoto
              key={`factura-foto-${movimiento.id}`}
              movimiento={movimiento}
              onPendingChange={onPendingChange}
              onSuccess={() => {}}
            />
            <FacturaFotoExistente movimiento={movimiento} />
          </>
        ) : (
          <Alert variant="neutral">
            <Info aria-hidden="true" />
            <AlertTitle>Servicio aún cotizado</AlertTitle>
            <AlertDescription>
              Cuando se complete la cita pasará a cartera por cobrar y podrás emitir factura o registrar su pago.
            </AlertDescription>
          </Alert>
        )}
      </Sheet.Body>

      <Sheet.Footer>
        <ActionButton
          type="button"
          variant="outline"
          onClick={cerrarSheet}
          className="w-full sm:w-auto"
        >
          Cerrar
        </ActionButton>
        {puedePagar ? (
          <ActionButton
            type="button"
            variant="primary"
            onClick={pasarAPagoDesdeDetalle}
            className="w-full sm:w-auto"
          >
            <CreditCard data-icon="inline-start" aria-hidden="true" />
            <span>{movimiento.estadoCaja === "PARCIAL" ? "Registrar abono" : "Registrar pago"}</span>
          </ActionButton>
        ) : null}
      </Sheet.Footer>
    </>
  );
}

function VistaRegistrarPago({
  movimiento,
  onPendingChange,
}: {
  movimiento: MovimientoCajaDto;
  onPendingChange: (pending: boolean) => void;
}) {
  const {
    actions: { cancelarPago, cerrarSheet },
  } = useContabilidad();

  return (
    <>
      <Sheet.Header>
        <div className="flex flex-wrap items-center gap-2">
          <span className="font-mono text-xs font-semibold text-muted-foreground">
            Orden #{movimiento.ordenNumero}
          </span>
          <BadgeEstadoOrden estado={movimiento.ordenEstado} />
          <BadgeEstadoCobro estado={movimiento.estadoCaja} />
        </div>
        <Sheet.Title>
          {movimiento.estadoCaja === "PARCIAL" ? "Registrar abono" : "Registrar pago"}
        </Sheet.Title>
        <Sheet.Description>
          <span dir="auto">{movimiento.clienteNombre}</span> (
          <span dir="auto">{movimiento.servicioNombre}</span>)
        </Sheet.Description>
      </Sheet.Header>

      <FormularioRegistrarPago
        key={movimiento.id}
        movimiento={movimiento}
        onCancelar={cancelarPago}
        onSuccess={cerrarSheet}
        onPendingChange={onPendingChange}
      />
    </>
  );
}

export function MovimientoCajaSheet() {
  const {
    state: { selectedMovimiento, sheetMode },
    actions: { cerrarSheet },
  } = useContabilidad();
  const [mutating, setMutating] = useState(false);

  return (
    <Sheet.Root
      open={selectedMovimiento !== null}
      onClose={cerrarSheet}
      closeDisabled={mutating}
    >
      {selectedMovimiento ? (
        sheetMode === "pay" ? (
          <VistaRegistrarPago
            key={`${selectedMovimiento.id}:pay`}
            movimiento={selectedMovimiento}
            onPendingChange={setMutating}
          />
        ) : (
          <VistaDetalleMovimiento
            key={`${selectedMovimiento.id}:view`}
            movimiento={selectedMovimiento}
            onPendingChange={setMutating}
          />
        )
      ) : null}
    </Sheet.Root>
  );
}

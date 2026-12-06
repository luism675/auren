"use client";

import type { ReactNode } from "react";
import { CreditCard, MessageCircle } from "lucide-react";
import type { MovimientoCajaDto } from "../../contracts";
import { formatCop, whatsappUrl } from "@/shared/presentation/format";
import { ActionButton } from "./ui-primitivos-contabilidad";

export function ContactoWhatsAppCaja({
  nombre,
  telefono,
}: {
  nombre: string;
  telefono: string;
}) {
  const href = whatsappUrl(telefono);
  if (href === "#") {
    return (
      <span className="text-xs text-muted-foreground tabular-nums">
        {telefono || "Sin teléfono"}
      </span>
    );
  }
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      onClick={(event) => event.stopPropagation()}
      aria-label={`Escribir por WhatsApp a ${nombre}`}
      className="inline-flex items-center gap-1.5 rounded-md text-xs font-medium text-muted-foreground transition-colors duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] [@media(hover:hover)_and_(pointer:fine)]:hover:text-success focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
    >
      <MessageCircle className="size-3.5 shrink-0 text-success" aria-hidden="true" />
      <span className="tabular-nums">{telefono}</span>
    </a>
  );
}

export function MetaFilaCaja({
  label,
  children,
}: {
  label: ReactNode;
  children: ReactNode;
}) {
  return (
    <div className="flex items-start justify-between gap-3">
      <span className="inline-flex shrink-0 items-center gap-1.5 text-muted-foreground">
        {label}
      </span>
      <span className="min-w-0 text-right text-foreground">{children}</span>
    </div>
  );
}

export function ResumenImporteCaja({ movimiento }: { movimiento: MovimientoCajaDto }) {
  return (
    <div className="flex flex-col items-end gap-0.5 tabular-nums">
      <span className="font-semibold text-foreground">{formatCop(movimiento.valor)}</span>
      {movimiento.estadoCaja === "PARCIAL" ? (
        <span className="text-xs text-muted-foreground">
          Abonado {formatCop(movimiento.valorPagado)}, saldo{" "}
          {formatCop(movimiento.saldoPendiente)}
        </span>
      ) : null}
    </div>
  );
}

export function AccionPagoTabla({
  movimiento,
  onRegistrarPago,
}: {
  movimiento: MovimientoCajaDto;
  onRegistrarPago: (movimientoId: string) => void;
}) {
  const puedePagar =
    movimiento.estadoCaja === "PENDIENTE" || movimiento.estadoCaja === "PARCIAL";

  if (!puedePagar) {
    return (
      <span className="text-xs text-muted-foreground">
        {movimiento.estadoCaja === "PAGADO" ? "Factura / detalle" : "Ver detalle"}
      </span>
    );
  }

  return (
    <ActionButton
      type="button"
      variant="primary"
      size="sm"
      onClick={(event) => {
        event.stopPropagation();
        onRegistrarPago(movimiento.id);
      }}
    >
      <CreditCard data-icon="inline-start" aria-hidden="true" />
      <span>{movimiento.estadoCaja === "PARCIAL" ? "Registrar abono" : "Registrar pago"}</span>
    </ActionButton>
  );
}

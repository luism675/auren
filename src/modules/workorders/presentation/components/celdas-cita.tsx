"use client";

import { ExternalLink, MapPin, MessageCircle } from "lucide-react";
import type { OrdenListaDto } from "../../contracts";
import { formatCop, whatsappUrl } from "@/shared/presentation/format";
import {
  BadgeEstadoPagoOrden,
  etiquetaMetodoPagoOrden,
} from "./etiquetas-pago-cita";

export function WhatsAppLink({
  nombre,
  telefono,
}: {
  nombre: string;
  telefono: string;
}) {
  const href = whatsappUrl(telefono);
  if (href === "#") return null;

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      onClick={(event) => event.stopPropagation()}
      aria-label={`Escribir por WhatsApp a ${nombre} (${telefono})`}
      className="inline-flex items-center gap-1 rounded-md text-xs font-medium text-muted-foreground transition-colors duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] hover:text-success focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
    >
      <MessageCircle
        className="size-3.5 shrink-0 text-success"
        aria-hidden="true"
      />
      <span className="tabular-nums">{telefono}</span>
    </a>
  );
}

export function MapsLink({
  linkMaps,
  clienteNombre,
}: {
  linkMaps: string | null;
  clienteNombre: string;
}) {
  if (!linkMaps) return null;

  return (
    <a
      href={linkMaps}
      target="_blank"
      rel="noopener noreferrer"
      onClick={(event) => event.stopPropagation()}
      aria-label={`Abrir ubicación de ${clienteNombre} en Google Maps`}
      className="inline-flex shrink-0 items-center gap-1 rounded-md text-xs font-medium text-primary transition-colors duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
    >
      <MapPin className="size-3 shrink-0" aria-hidden="true" />
      <span>Maps</span>
      <ExternalLink className="size-3 shrink-0" aria-hidden="true" />
    </a>
  );
}

export function CeldaPagoValor({ orden }: { orden: OrdenListaDto }) {
  const total = orden.totalFinal ?? orden.valorCotizado;
  return (
    <div className="flex flex-col items-end gap-1">
      <div className="flex items-baseline gap-1.5">
        {orden.descuentoValor > 0 && orden.valorCotizado !== null ? (
          <span className="text-xs text-muted-foreground line-through tabular-nums">
            {formatCop(orden.valorCotizado)}
          </span>
        ) : null}
        <span className="font-medium text-foreground tabular-nums">
          {formatCop(total)}
        </span>
      </div>
      <div className="flex flex-wrap items-center justify-end gap-1.5">
        <BadgeEstadoPagoOrden estado={orden.estadoPago} />
        {orden.metodoPagoAcordado ? (
          <span className="text-[11px] text-muted-foreground">
            {etiquetaMetodoPagoOrden(orden.metodoPagoAcordado)}
          </span>
        ) : null}
      </div>
      {orden.estadoPago === "PARCIAL" ? (
        <span className="text-[11px] text-muted-foreground tabular-nums">
          Abono {formatCop(orden.valorPagado)}
        </span>
      ) : null}
    </div>
  );
}

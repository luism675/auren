"use client";

import type { ReactNode } from "react";
import { MessageCircle, ShieldOff, Star } from "lucide-react";
import type { ValoracionDto } from "../../contracts";
import {
  buildWhatsappRefuerzoUrl,
  urgenciaPorVencerBadge,
} from "../lib/formato-retencion";
import { formatFecha, whatsappUrl } from "@/shared/presentation/format";
import { Badge } from "@/shared/presentation/ui/badge";
import { cn } from "@/shared/presentation/ui/utils";
import { ActionButton, Spinner } from "./ui-primitivos-retencion";

export function ContactoWhatsAppRetencion({
  nombre,
  telefono,
  aceptaContacto = true,
  conMensajeRefuerzo = false,
}: {
  nombre: string;
  telefono: string;
  aceptaContacto?: boolean;
  conMensajeRefuerzo?: boolean;
}) {
  if (!aceptaContacto) {
    return (
      <span className="inline-flex items-center gap-1 text-xs text-muted-foreground">
        <ShieldOff className="size-3.5 shrink-0" aria-hidden="true" />
        <span>Sin consentimiento Ley 1581</span>
      </span>
    );
  }

  const href = conMensajeRefuerzo
    ? buildWhatsappRefuerzoUrl(telefono)
    : whatsappUrl(telefono);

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
      aria-label={
        conMensajeRefuerzo
          ? `Enviar recordatorio de refuerzo por WhatsApp a ${nombre}`
          : `Escribir por WhatsApp a ${nombre}`
      }
      className="inline-flex items-center gap-1.5 rounded-md text-xs font-medium text-muted-foreground transition-colors duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] [@media(hover:hover)_and_(pointer:fine)]:hover:text-success focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
    >
      <MessageCircle className="size-3.5 shrink-0 text-success" aria-hidden="true" />
      <span className="tabular-nums">{telefono}</span>
    </a>
  );
}

export function MetaFilaMovil({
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

export function BadgeUrgenciaPorVencer({ diasRestantes }: { diasRestantes: number }) {
  const urg = urgenciaPorVencerBadge(diasRestantes);
  return (
    <Badge variant={urg.variant} dot className="tabular-nums">
      {urg.label}
    </Badge>
  );
}

export function BadgeRecompensaReferido({ entregada }: { entregada: boolean }) {
  return entregada ? (
    <Badge variant="success" dot>
      Entregada
    </Badge>
  ) : (
    <Badge variant="neutral" dot>
      Pendiente
    </Badge>
  );
}

export function CalificacionValoracion({
  conforme,
  puntaje,
}: {
  conforme: boolean;
  puntaje: number | null;
}) {
  return (
    <div className="flex flex-col items-start gap-1.5">
      {puntaje !== null ? (
        <div
          className="inline-flex items-center gap-1.5"
          aria-label={`Calificación: ${puntaje} de 5`}
        >
          <div className="inline-flex items-center gap-0.5" aria-hidden="true">
            {[1, 2, 3, 4, 5].map((n) => (
              <Star
                key={n}
                className={cn(
                  "size-3.5",
                  n <= puntaje ? "fill-warning text-warning" : "text-input",
                )}
              />
            ))}
          </div>
          <span className="text-xs font-medium text-muted-foreground tabular-nums">
            {puntaje}/5
          </span>
        </div>
      ) : (
        <p className="text-xs text-muted-foreground">Sin puntaje</p>
      )}
      <Badge variant={conforme ? "success" : "destructive"} dot>
        {conforme ? "Conforme" : "Reportó novedad"}
      </Badge>
    </div>
  );
}

export function SeguimientoValoracion({ atendidaEn }: { atendidaEn: string | null }) {
  if (!atendidaEn) {
    return (
      <Badge variant="warning" dot>
        Sin atender
      </Badge>
    );
  }
  return (
    <div className="flex flex-col items-start gap-1">
      <Badge variant="success" dot>
        Atendida
      </Badge>
      <p className="text-xs whitespace-nowrap text-muted-foreground tabular-nums">
        {formatFecha(atendidaEn)}
      </p>
    </div>
  );
}

export function BotonAtenderValoracion({
  valoracion,
  atendiendoId,
  onAtender,
}: {
  valoracion: ValoracionDto;
  atendiendoId: string | null;
  onAtender: (v: ValoracionDto) => void;
}) {
  if (valoracion.atendidaEn !== null) {
    return <span className="text-xs text-muted-foreground">Gestionada</span>;
  }
  const guardando = atendiendoId === valoracion.id;
  return (
    <ActionButton
      type="button"
      variant="outline"
      size="sm"
      disabled={guardando}
      onClick={(event) => {
        event.stopPropagation();
        onAtender(valoracion);
      }}
    >
      {guardando ? <Spinner data-icon="inline-start" /> : null}
      <span>{guardando ? "Guardando..." : "Marcar atendida"}</span>
    </ActionButton>
  );
}

"use client";

import { Building2, CheckCircle2, MapPin, MessageCircle, User } from "lucide-react";
import type { ClienteResumenDto, TipoCliente } from "../../contracts";
import { formatFecha, whatsappUrl } from "@/shared/presentation/format";
import { Badge } from "@/shared/presentation/ui/badge";
import { buttonVariants } from "@/shared/presentation/ui/button";
import { cn } from "@/shared/presentation/ui/utils";
import { formatTelefonoVisual } from "../lib/formato-clientes";

export function TipoClienteBadge({ tipo }: { tipo: TipoCliente }) {
  const esEmpresa = tipo === "EMPRESA";
  return (
    <Badge
      variant={esEmpresa ? "info" : "neutral"}
      className="shrink-0 gap-1.5 font-medium whitespace-nowrap"
    >
      {esEmpresa ? (
        <Building2 className="size-3" aria-hidden="true" />
      ) : (
        <User className="size-3" aria-hidden="true" />
      )}
      <span>{esEmpresa ? "Empresa" : "Persona"}</span>
    </Badge>
  );
}

export function WhatsAppEnlaceInline({
  telefono,
  nombre,
}: {
  telefono: string;
  nombre: string;
}) {
  const telefonoVisual = formatTelefonoVisual(telefono);
  const url = whatsappUrl(telefono);

  if (url === "#") {
    return (
      <span className="inline-flex items-center gap-1.5 text-muted-foreground tabular-nums">
        <span>{telefonoVisual || "Sin teléfono"}</span>
      </span>
    );
  }

  return (
    <a
      href={url}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={`Escribir por WhatsApp a ${nombre} (${telefonoVisual})`}
      onClick={(event) => event.stopPropagation()}
      className="group/wa inline-flex items-center gap-1.5 font-medium text-foreground tabular-nums transition-colors hover:text-primary focus-visible:rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
    >
      <MessageCircle
        className="size-3.5 shrink-0 text-primary transition-transform group-hover/wa:scale-105"
        aria-hidden="true"
      />
      <span>{telefonoVisual}</span>
    </a>
  );
}

export function WhatsAppEnlaceBoton({
  telefono,
  nombre,
}: {
  telefono: string;
  nombre: string;
}) {
  const telefonoVisual = formatTelefonoVisual(telefono);
  const url = whatsappUrl(telefono);

  if (url === "#") {
    return (
      <button
        type="button"
        disabled
        aria-label={`WhatsApp no disponible para ${nombre}`}
        className={cn(
          buttonVariants({ variant: "outline", size: "sm" }),
          "gap-1.5 [&_svg]:size-3.5 [&_svg]:shrink-0"
        )}
      >
        <MessageCircle aria-hidden="true" />
        <span>WhatsApp</span>
      </button>
    );
  }

  return (
    <a
      href={url}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={`Escribir por WhatsApp a ${nombre} (${telefonoVisual})`}
      className={cn(
        buttonVariants({ variant: "outline", size: "sm" }),
        "gap-1.5 [&_svg]:size-3.5 [&_svg]:shrink-0"
      )}
    >
      <MessageCircle aria-hidden="true" />
      <span>WhatsApp</span>
    </a>
  );
}

export function SedeResumenCompacto({
  cliente,
}: {
  cliente: ClienteResumenDto;
}) {
  const sede = cliente.sedes[0];
  if (!sede) {
    return (
      <span className="text-xs text-muted-foreground">Sin sede registrada</span>
    );
  }

  const direccionTexto = `${sede.barrio ? `${sede.barrio}, ${sede.direccion}` : sede.direccion}${cliente.sedes.length > 1 ? ` (+${cliente.sedes.length - 1})` : ""}`;

  return (
    <div className="flex min-w-0 flex-col gap-0.5">
      <div className="flex items-center gap-1.5 text-sm text-foreground">
        <MapPin
          className="size-3.5 shrink-0 text-muted-foreground"
          aria-hidden="true"
        />
        <span
          dir="auto"
          title={sede.municipio}
          className="truncate font-medium"
        >
          {sede.municipio}
        </span>
      </div>
      <p
        dir="auto"
        title={direccionTexto}
        className="truncate pl-5 text-xs text-muted-foreground"
      >
        {direccionTexto}
      </p>
    </div>
  );
}

export function Ley1581Estado({
  consentimiento,
}: {
  consentimiento: boolean;
}) {
  if (!consentimiento) {
    return (
      <span className="shrink-0 text-xs whitespace-nowrap text-muted-foreground">
        Sin registro
      </span>
    );
  }

  return (
    <Badge variant="success" className="shrink-0 gap-1.5 whitespace-nowrap">
      <CheckCircle2 className="size-3" aria-hidden="true" />
      <span>Autorizado</span>
    </Badge>
  );
}

export function Ley1581EstadoConFecha({
  consentimiento,
  fechaConsentimiento,
}: {
  consentimiento: boolean;
  fechaConsentimiento: string | null;
}) {
  if (!consentimiento) {
    return <span className="text-xs text-muted-foreground">Sin registro</span>;
  }

  return (
    <div className="flex flex-col items-start gap-1">
      <Badge variant="success" className="gap-1.5">
        <CheckCircle2 className="size-3" aria-hidden="true" />
        <span>Autorizado</span>
      </Badge>
      {fechaConsentimiento ? (
        <span className="text-xs text-muted-foreground tabular-nums">
          Registrado el {formatFecha(fechaConsentimiento)}
        </span>
      ) : null}
    </div>
  );
}

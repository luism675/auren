"use client";

import { Building2, MessageCircle, User } from "lucide-react";
import type { ClienteResumenDto, SedeDto } from "../../contracts";
import { formatFecha, whatsappUrl } from "@/shared/presentation/format";
import { Badge } from "@/shared/presentation/ui/badge";
import { buttonVariants } from "@/shared/presentation/ui/button";
import { cn } from "@/shared/presentation/ui/utils";

export function formatTelefonoVisual(telefono: string): string {
  const digits = telefono.replace(/\D/g, "");
  return digits.length === 10
    ? `${digits.slice(0, 3)} ${digits.slice(3, 6)} ${digits.slice(6)}`
    : telefono;
}

export function getClienteMeta(cliente: ClienteResumenDto) {
  const nombre =
    cliente.tipo === "PERSONA"
      ? `${cliente.nombre} ${cliente.apellido ?? ""}`.trim()
      : cliente.nombre.trim() || cliente.razonSocial?.trim() || "Empresa sin nombre";
  return {
    nombre,
    sedePrincipal: cliente.sedes.find((s) => s.activa) ?? cliente.sedes[0],
    sedesAdicionales: cliente.sedes.length > 1 ? cliente.sedes.length - 1 : 0,
    waHref: whatsappUrl(cliente.telefono),
    telefonoVisual: formatTelefonoVisual(cliente.telefono),
  };
}

export function TipoClienteBadge({ tipo }: { tipo: ClienteResumenDto["tipo"] }) {
  const esEmpresa = tipo === "EMPRESA";
  const Icon = esEmpresa ? Building2 : User;
  return (
    <Badge variant={esEmpresa ? "info" : "neutral"}>
      <Icon className="h-3 w-3 shrink-0" aria-hidden="true" />
      <span>{esEmpresa ? "Empresa" : "Persona"}</span>
    </Badge>
  );
}

export function WhatsAppEnlace({
  href,
  telefono,
  nombre,
  variant = "inline",
}: {
  href: string;
  telefono: string;
  nombre: string;
  variant?: "inline" | "button";
}) {
  if (href === "#") {
    return <span className="text-sm text-muted-foreground tabular-nums">{telefono}</span>;
  }
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={`Escribir por WhatsApp a ${nombre}`}
      className={cn(
        variant === "button"
          ? cn(buttonVariants({ variant: "outline", size: "sm" }), "tabular-nums")
          : "-mx-2 inline-flex items-center gap-1.5 rounded-lg px-2 py-1 text-sm font-medium text-foreground tabular-nums transition-[background-color,color] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] hover:bg-surface-subtle hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
      )}
    >
      <MessageCircle className="h-3.5 w-3.5 shrink-0 text-success" aria-hidden="true" />
      <span>{telefono}</span>
    </a>
  );
}

export function SedeResumen({
  sede,
  extras,
  compact = false,
}: {
  sede?: SedeDto;
  extras: number;
  compact?: boolean;
}) {
  if (!sede) {
    return <span className="text-xs text-muted-foreground">Sin sedes registradas</span>;
  }
  return (
    <div className="min-w-0 space-y-0.5">
      <div className="flex items-center gap-2">
        <p className={cn("text-foreground", compact ? "text-xs break-words" : "truncate text-sm")}>
          {sede.direccion}
        </p>
        {!compact && extras > 0 ? (
          <Badge variant="neutral" className="shrink-0 tabular-nums">
            +{extras} {extras === 1 ? "sede" : "sedes"}
          </Badge>
        ) : null}
      </div>
      <div className="flex flex-wrap items-center gap-1.5 text-xs text-muted-foreground">
        <span className="truncate">
          {sede.municipio}
          {!compact && sede.barrio ? ` · ${sede.barrio}` : ""}
        </span>
        {compact && extras > 0 ? (
          <Badge variant="neutral" className="tabular-nums">
            +{extras} {extras === 1 ? "sede" : "sedes"}
          </Badge>
        ) : null}
      </div>
    </div>
  );
}

export function Ley1581Estado({
  aceptaContacto,
  consentimientoEn,
  mostrarFecha = true,
}: {
  aceptaContacto: boolean;
  consentimientoEn: string | null;
  mostrarFecha?: boolean;
}) {
  if (!aceptaContacto) {
    return (
      <Badge variant="neutral" dot>
        Pendiente
      </Badge>
    );
  }
  return (
    <div className="flex flex-col items-start gap-1">
      <Badge variant="success" dot>
        Autorizado
      </Badge>
      {mostrarFecha && consentimientoEn ? (
        <span className="text-xs whitespace-nowrap text-muted-foreground">
          {formatFecha(consentimientoEn)}
        </span>
      ) : null}
    </div>
  );
}

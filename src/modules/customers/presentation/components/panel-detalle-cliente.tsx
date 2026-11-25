"use client";

import { useState } from "react";
import Link from "next/link";
import {
  Archive,
  ArrowUpRight,
  Building2,
  MapPin,
  MessageCircle,
  ShieldCheck,
  Ticket,
  User,
  X,
} from "lucide-react";
import type { ClienteResumenDto } from "../../contracts";
import { formatAreaM2, formatFecha, whatsappUrl } from "@/shared/presentation/format";
import { Badge } from "@/shared/presentation/ui/badge";
import { Button, buttonVariants } from "@/shared/presentation/ui/button";
import { Card } from "@/shared/presentation/ui/card";
import { cn } from "@/shared/presentation/ui/utils";
import { ModalArchivarCliente } from "./modal-archivar-cliente";

interface PanelDetalleClienteProps {
  cliente: ClienteResumenDto;
  onClose: () => void;
}

export function PanelDetalleCliente({ cliente, onClose }: PanelDetalleClienteProps) {
  const [confirmarArchivo, setConfirmarArchivo] = useState(false);
  const esEmpresa = cliente.tipo === "EMPRESA";
  const nombre = esEmpresa
    ? cliente.nombre.trim() || cliente.razonSocial?.trim() || "Empresa sin nombre"
    : `${cliente.nombre} ${cliente.apellido ?? ""}`.trim();
  const waHref = whatsappUrl(cliente.telefono);
  const Icon = esEmpresa ? Building2 : User;

  return (
    <Card className="flex min-w-0 flex-1 flex-col overflow-hidden animate-in fade-in slide-in-from-right-4 duration-200 md:h-full md:min-h-0">
      <div className="flex items-start justify-between gap-3 border-b border-border bg-[color-mix(in_oklab,var(--surface-subtle)_50%,var(--card))] px-5 py-4">
        <div className="min-w-0 space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="truncate text-base font-semibold text-foreground">{nombre}</h3>
            <Badge variant={esEmpresa ? "info" : "neutral"}>
              <Icon className="h-3 w-3 shrink-0" aria-hidden="true" />
              <span>{esEmpresa ? "Empresa" : "Persona"}</span>
            </Badge>
            <Badge variant={cliente.aceptaContacto ? "success" : "neutral"} dot>
              {cliente.aceptaContacto ? "Ley 1581 OK" : "Sin consentimiento"}
            </Badge>
          </div>
          <p className="truncate text-xs text-muted-foreground">
            {cliente.documento || "Sin documento"}
            {cliente.razonSocial && esEmpresa ? ` · ${cliente.razonSocial}` : ""}
          </p>
        </div>

        <div className="flex shrink-0 items-center gap-1.5">
          <Link
            href={`/clientes/${cliente.id}`}
            className={cn(buttonVariants({ variant: "primary", size: "sm" }), "group shadow-sm")}
          >
            <span>Ver ficha completa</span>
            <ArrowUpRight
              className="h-3.5 w-3.5 shrink-0 transition-transform duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] group-hover:translate-x-0.5 group-hover:-translate-y-0.5 motion-reduce:transform-none"
              aria-hidden="true"
            />
          </Link>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            aria-label="Archivar cliente"
            title="Archivar cliente"
            onClick={() => setConfirmarArchivo(true)}
            className="text-muted-foreground hover:bg-destructive-soft/40 hover:text-destructive"
          >
            <Archive className="h-4 w-4" aria-hidden="true" />
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            aria-label="Cerrar detalle de cliente"
            onClick={onClose}
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-3 border-b border-border px-5 py-3 sm:grid-cols-3">
        <div className="rounded-xl border border-border bg-surface-subtle/40 px-3 py-2">
          <p className="text-[11px] font-medium text-muted-foreground">Teléfono / WhatsApp</p>
          {waHref !== "#" ? (
            <a
              href={waHref}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-0.5 inline-flex items-center gap-1.5 text-sm font-semibold text-foreground tabular-nums hover:text-primary"
            >
              <MessageCircle className="h-3.5 w-3.5 text-success" aria-hidden="true" />
              <span>{cliente.telefono}</span>
            </a>
          ) : (
            <p className="mt-0.5 text-sm font-semibold text-foreground tabular-nums">
              {cliente.telefono || "—"}
            </p>
          )}
        </div>

        <div className="rounded-xl border border-border bg-surface-subtle/40 px-3 py-2">
          <p className="text-[11px] font-medium text-muted-foreground">Código referido</p>
          <p className="mt-0.5 inline-flex items-center gap-1.5 font-mono text-sm font-semibold text-foreground">
            <Ticket className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
            <span>{cliente.codigoReferido || "—"}</span>
          </p>
        </div>

        <div className="rounded-xl border border-border bg-surface-subtle/40 px-3 py-2">
          <p className="text-[11px] font-medium text-muted-foreground">Consentimiento</p>
          <p className="mt-0.5 inline-flex items-center gap-1.5 text-sm font-semibold text-foreground">
            <ShieldCheck className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
            <span>
              {cliente.consentimientoEn ? formatFecha(cliente.consentimientoEn) : "Pendiente"}
            </span>
          </p>
        </div>
      </div>

      <div className="table-scroll min-h-0 flex-1 divide-y divide-border overflow-auto">
        <div className="px-5 py-2.5 text-xs font-semibold tracking-wider text-muted-foreground uppercase">
          Sedes registradas ({cliente.sedes.length})
        </div>
        {cliente.sedes.length === 0 ? (
          <div className="px-5 py-6 text-sm text-muted-foreground">
            Este cliente aún no tiene sedes registradas.
          </div>
        ) : (
          cliente.sedes.map((sede) => (
            <div
              key={sede.id}
              className="flex items-start justify-between gap-3 px-5 py-3.5 transition-colors hover:bg-surface-subtle/30"
            >
              <div className="flex min-w-0 items-start gap-2.5">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
                <div className="min-w-0 space-y-0.5">
                  <p className="text-sm font-medium text-foreground">{sede.direccion}</p>
                  <p className="text-xs text-muted-foreground">
                    {sede.municipio}
                    {sede.barrio ? ` · ${sede.barrio}` : ""}
                    {sede.areaM2 !== null ? ` · ${formatAreaM2(sede.areaM2)}` : ""}
                  </p>
                </div>
              </div>
              <Badge variant={sede.activa ? "success" : "neutral"} dot>
                {sede.activa ? "Activa" : "Inactiva"}
              </Badge>
            </div>
          ))
        )}
      </div>

      <ModalArchivarCliente
        cliente={confirmarArchivo ? cliente : null}
        onClose={() => setConfirmarArchivo(false)}
        onArchivado={onClose}
      />
    </Card>
  );
}

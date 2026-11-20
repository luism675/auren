"use client";

import { Building2, MapPin, MessageCircle, User } from "lucide-react";
import type { ClienteResumenDto, SedeDto } from "../../contracts";
import { formatFecha, whatsappUrl } from "@/shared/presentation/format";
import { Badge } from "@/shared/presentation/ui/badge";
import { buttonVariants } from "@/shared/presentation/ui/button";
import { Card } from "@/shared/presentation/ui/card";
import { Skeleton } from "@/shared/presentation/ui/skeleton";
import { cn } from "@/shared/presentation/ui/utils";

export interface TablaClientesProps {
  items: ClienteResumenDto[];
}

const COLUMNAS = ["Cliente", "Documento", "Teléfono", "Sede principal", "Ley 1581", "Código referido"] as const;

function formatTelefonoVisual(telefono: string): string {
  const digits = telefono.replace(/\D/g, "");
  return digits.length === 10 ? `${digits.slice(0, 3)} ${digits.slice(3, 6)} ${digits.slice(6)}` : telefono;
}

function getClienteMeta(cliente: ClienteResumenDto) {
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

function TipoClienteBadge({ tipo }: { tipo: ClienteResumenDto["tipo"] }) {
  const esEmpresa = tipo === "EMPRESA";
  const Icon = esEmpresa ? Building2 : User;
  return (
    <Badge variant={esEmpresa ? "info" : "neutral"}>
      <Icon className="h-3 w-3 shrink-0" aria-hidden="true" />
      <span>{esEmpresa ? "Empresa" : "Persona"}</span>
    </Badge>
  );
}

function WhatsAppEnlace({ href, telefono, nombre, variant = "inline" }: { href: string; telefono: string; nombre: string; variant?: "inline" | "button" }) {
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

function SedeResumen({ sede, extras, compact = false }: { sede?: SedeDto; extras: number; compact?: boolean }) {
  if (!sede) {
    return <span className="text-xs text-muted-foreground">Sin sedes registradas</span>;
  }
  return (
    <div className="min-w-0 space-y-0.5">
      <div className="flex items-center gap-2">
        <p className={cn("text-foreground", compact ? "text-xs break-words" : "truncate text-sm")}>{sede.direccion}</p>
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

function Ley1581Estado({ aceptaContacto, consentimientoEn, mostrarFecha = true }: { aceptaContacto: boolean; consentimientoEn: string | null; mostrarFecha?: boolean }) {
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
        <span className="text-xs whitespace-nowrap text-muted-foreground">{formatFecha(consentimientoEn)}</span>
      ) : null}
    </div>
  );
}

export function TablaClientes({ items }: TablaClientesProps) {
  return (
    <>
      <Card className="hidden overflow-hidden md:flex md:h-full md:min-h-0 md:flex-1 md:flex-col">
        <div className="table-scroll min-h-0 flex-1 overflow-auto">
          <table className="w-full border-collapse text-left text-sm">
            <thead className="sticky top-0 z-10 border-b border-border bg-[color-mix(in_oklab,var(--surface-subtle)_60%,var(--card))]">
              <tr>
                {COLUMNAS.map((col) => (
                  <th key={col} scope="col" className="px-4 py-3 text-xs font-medium whitespace-nowrap text-muted-foreground first:pl-5 last:pr-5">
                    {col}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {items.map((cliente) => {
                const meta = getClienteMeta(cliente);
                return (
                  <tr key={cliente.id} className="transition-colors duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] hover:bg-surface-subtle/40">
                    <td className="py-3.5 pr-4 pl-5 align-middle">
                      <div className="flex flex-col items-start gap-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-medium text-foreground">{meta.nombre}</span>
                          <TipoClienteBadge tipo={cliente.tipo} />
                        </div>
                        {cliente.tipo === "EMPRESA" && cliente.razonSocial ? (
                          <span className="text-xs text-muted-foreground">{cliente.razonSocial}</span>
                        ) : null}
                      </div>
                    </td>
                    <td className="px-4 py-3.5 align-middle whitespace-nowrap">
                      {cliente.documento ? (
                        <span className="text-sm text-foreground tabular-nums">{cliente.documento}</span>
                      ) : (
                        <span className="text-xs text-muted-foreground">Sin registro</span>
                      )}
                    </td>
                    <td className="px-4 py-3.5 align-middle whitespace-nowrap">
                      <WhatsAppEnlace href={meta.waHref} telefono={meta.telefonoVisual} nombre={meta.nombre} />
                    </td>
                    <td className="max-w-[360px] px-4 py-3.5 align-middle">
                      <SedeResumen sede={meta.sedePrincipal} extras={meta.sedesAdicionales} />
                    </td>
                    <td className="px-4 py-3.5 align-middle">
                      <Ley1581Estado aceptaContacto={cliente.aceptaContacto} consentimientoEn={cliente.consentimientoEn} />
                    </td>
                    <td className="py-3.5 pr-5 pl-4 align-middle whitespace-nowrap">
                      <span className="inline-flex rounded-lg bg-surface-subtle px-2.5 py-1 font-mono text-xs font-medium text-foreground">
                        {cliente.codigoReferido}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </Card>

      <div className="grid gap-3 md:hidden">
        {items.map((cliente) => {
          const meta = getClienteMeta(cliente);
          return (
            <Card key={cliente.id} className="p-4">
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0 flex-1">
                  <h3 className="text-base leading-snug font-semibold break-words text-foreground">{meta.nombre}</h3>
                  {cliente.tipo === "EMPRESA" && cliente.razonSocial ? (
                    <p className="mt-0.5 truncate text-xs text-muted-foreground">{cliente.razonSocial}</p>
                  ) : null}
                </div>
                <div className="shrink-0">
                  <TipoClienteBadge tipo={cliente.tipo} />
                </div>
              </div>

              <div className="mt-3 space-y-2 text-xs">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-muted-foreground">Documento</span>
                  <span className={cn("tabular-nums", cliente.documento ? "font-medium text-foreground" : "text-muted-foreground")}>
                    {cliente.documento ?? "Sin registro"}
                  </span>
                </div>
                <div className="flex items-start gap-2 text-muted-foreground">
                  <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  <div className="min-w-0 flex-1">
                    <SedeResumen sede={meta.sedePrincipal} extras={meta.sedesAdicionales} compact />
                  </div>
                </div>
                <div className="flex items-center justify-between gap-2 pt-0.5">
                  <span className="text-muted-foreground">Ley 1581</span>
                  <Ley1581Estado aceptaContacto={cliente.aceptaContacto} consentimientoEn={cliente.consentimientoEn} mostrarFecha={false} />
                </div>
              </div>

              <div className="mt-3.5 flex flex-wrap items-center justify-between gap-2 border-t border-border pt-3">
                <div className="flex items-center gap-1.5">
                  <span className="text-xs text-muted-foreground">Referido</span>
                  <span className="inline-flex rounded-lg bg-surface-subtle px-2 py-0.5 font-mono text-xs font-medium text-foreground">
                    {cliente.codigoReferido}
                  </span>
                </div>
                <WhatsAppEnlace href={meta.waHref} telefono={meta.telefonoVisual} nombre={meta.nombre} variant="button" />
              </div>
            </Card>
          );
        })}
      </div>
    </>
  );
}

export function TablaClientesSkeleton() {
  return (
    <>
      <Card className="hidden overflow-hidden md:flex md:h-full md:min-h-0 md:flex-1 md:flex-col" aria-hidden="true">
        <div className="table-scroll min-h-0 flex-1 overflow-auto">
          <table className="w-full border-collapse text-left text-sm">
            <thead className="sticky top-0 z-10 border-b border-border bg-[color-mix(in_oklab,var(--surface-subtle)_60%,var(--card))]">
              <tr>
                {COLUMNAS.map((col) => (
                  <th key={col} scope="col" className="px-4 py-3 text-xs font-medium whitespace-nowrap text-muted-foreground first:pl-5 last:pr-5">
                    {col}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {[0, 1, 2, 3, 4, 5].map((index) => (
                <tr key={index}>
                  <td className="py-4 pr-4 pl-5 align-middle">
                    <div className="space-y-1.5">
                      <div className="flex items-center gap-2">
                        <Skeleton className="h-4 w-36" />
                        <Skeleton shape="pill" className="h-5 w-16" />
                      </div>
                      <Skeleton className="h-3 w-28" />
                    </div>
                  </td>
                  <td className="px-4 py-4 align-middle"><Skeleton className="h-4 w-24" /></td>
                  <td className="px-4 py-4 align-middle"><Skeleton className="h-4 w-28" /></td>
                  <td className="px-4 py-4 align-middle">
                    <div className="space-y-1.5">
                      <Skeleton className="h-4 w-44" />
                      <Skeleton className="h-3 w-28" />
                    </div>
                  </td>
                  <td className="px-4 py-4 align-middle"><Skeleton shape="pill" className="h-5 w-22" /></td>
                  <td className="py-4 pr-5 pl-4 align-middle"><Skeleton className="h-6 w-20 rounded-lg" /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
      <div className="grid gap-3 md:hidden" aria-hidden="true">
        {[0, 1, 2].map((index) => (
          <Card key={index} className="space-y-3 p-4">
            <div className="flex items-start justify-between gap-2">
              <Skeleton className="h-5 w-40" />
              <Skeleton shape="pill" className="h-5 w-16" />
            </div>
            <Skeleton className="h-3.5 w-full" />
            <div className="flex items-center justify-between border-t border-border pt-3">
              <Skeleton className="h-6 w-24 rounded-lg" />
              <Skeleton className="h-9 w-32 rounded-xl" />
            </div>
          </Card>
        ))}
      </div>
    </>
  );
}

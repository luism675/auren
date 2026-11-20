"use client";

import type { ReactNode } from "react";
import Link from "next/link";
import { CalendarClock, MapPin, MessageCircle, ShieldOff, Wrench } from "lucide-react";
import type { ClientePorVencerDto } from "../../contracts";
import { formatFecha, whatsappUrl } from "@/shared/presentation/format";
import { Badge, type BadgeProps } from "@/shared/presentation/ui/badge";
import { buttonVariants } from "@/shared/presentation/ui/button";
import { Card } from "@/shared/presentation/ui/card";
import { Skeleton } from "@/shared/presentation/ui/skeleton";
import { cn } from "@/shared/presentation/ui/utils";

export interface TablaPorVencerProps {
  items: ClientePorVencerDto[];
}

const MENSAJE_REFUERZO_WA =
  "Hola, te recordamos que está próximo el refuerzo de tu servicio de control de plagas.";

const COLUMNAS_POR_VENCER = [
  { label: "Cliente", align: "text-left" },
  { label: "Sede", align: "text-left" },
  { label: "Último servicio", align: "text-left" },
  { label: "Próxima visita", align: "text-left" },
  { label: "Urgencia", align: "text-left" },
  { label: "Acción", align: "text-right" },
] as const;

function buildWhatsappRefuerzoUrl(telefono: string): string {
  const base = whatsappUrl(telefono);
  return base === "#" ? "#" : `${base}?text=${encodeURIComponent(MENSAJE_REFUERZO_WA)}`;
}

function urgenciaBadge(diasRestantes: number): { label: string; variant: NonNullable<BadgeProps["variant"]> } {
  if (diasRestantes < 0) return { label: `Vencido hace ${Math.abs(diasRestantes)} d`, variant: "destructive" };
  if (diasRestantes === 0) return { label: "Vence hoy", variant: "warning" };
  if (diasRestantes <= 7) return { label: `En ${diasRestantes} d`, variant: "warning" };
  return { label: `En ${diasRestantes} d`, variant: "info" };
}

function ContactoPorVencer({ nombre, telefono, aceptaContacto }: { nombre: string; telefono: string; aceptaContacto: boolean }) {
  if (!aceptaContacto) {
    return (
      <span className="inline-flex items-center gap-1 text-xs text-muted-foreground">
        <ShieldOff className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
        <span>Sin consentimiento Ley 1581</span>
      </span>
    );
  }
  const href = buildWhatsappRefuerzoUrl(telefono);
  if (href === "#") {
    return <span className="text-xs tabular-nums text-muted-foreground">{telefono || "Sin teléfono"}</span>;
  }
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={`Enviar recordatorio de refuerzo por WhatsApp a ${nombre}`}
      className="inline-flex items-center gap-1 rounded-md text-xs font-medium text-muted-foreground transition-colors duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] hover:text-success focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
    >
      <MessageCircle className="h-3.5 w-3.5 shrink-0 text-success" aria-hidden="true" />
      <span className="tabular-nums">{telefono}</span>
      <span className="sr-only">(WhatsApp)</span>
    </a>
  );
}

function TablaPorVencerHead() {
  return (
    <thead className="sticky top-0 z-10 border-b border-border bg-[color-mix(in_oklab,var(--surface-subtle)_60%,var(--card))]">
      <tr>
        {COLUMNAS_POR_VENCER.map((col) => (
          <th key={col.label} scope="col" className={cn("px-4 py-3 text-xs font-medium whitespace-nowrap text-muted-foreground first:pl-5 last:pr-5", col.align)}>
            {col.label}
          </th>
        ))}
      </tr>
    </thead>
  );
}

function MetaFila({ label, children }: { label: ReactNode; children: ReactNode }) {
  return (
    <div className="flex items-start justify-between gap-3">
      <span className="inline-flex shrink-0 items-center gap-1.5 text-muted-foreground">{label}</span>
      <span className="min-w-0 text-right text-foreground">{children}</span>
    </div>
  );
}

export function TablaPorVencer({ items }: TablaPorVencerProps) {
  return (
    <>
      <Card className="hidden overflow-hidden md:flex md:h-full md:min-h-0 md:flex-1 md:flex-col">
        <div className="table-scroll min-h-0 flex-1 overflow-auto">
          <table className="w-full border-collapse text-left text-sm">
            <caption className="sr-only">Clientes próximos a vencer su refuerzo de servicio</caption>
            <TablaPorVencerHead />
            <tbody className="divide-y divide-border">
              {items.map((item) => {
                const urg = urgenciaBadge(item.diasRestantes);
                return (
                  <tr key={item.id} className="transition-colors duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] hover:bg-surface-subtle/35">
                    <td className="max-w-[240px] py-3.5 pr-4 pl-5 align-top">
                      <div className="min-w-0 space-y-1">
                        <p className="truncate font-medium text-foreground">{item.clienteNombre}</p>
                        <ContactoPorVencer nombre={item.clienteNombre} telefono={item.clienteTelefono} aceptaContacto={item.aceptaContacto} />
                      </div>
                    </td>
                    <td className="max-w-[230px] px-4 py-3.5 align-top">
                      <p className="truncate text-sm text-foreground">{item.sedeDireccion}</p>
                      <p className="truncate text-xs text-muted-foreground">{item.municipio}</p>
                    </td>
                    <td className="max-w-[250px] px-4 py-3.5 align-top">
                      <p className="truncate text-sm text-foreground">{item.servicioNombre}</p>
                      <p className="mt-0.5 text-xs text-muted-foreground">
                        <span className="font-mono">#{item.ordenNumero}</span> · {formatFecha(item.ultimaVisita)}
                      </p>
                    </td>
                    <td className="px-4 py-3.5 align-top whitespace-nowrap tabular-nums text-foreground">
                      {formatFecha(item.proximaVisita)}
                    </td>
                    <td className="px-4 py-3.5 align-top whitespace-nowrap">
                      <Badge variant={urg.variant} dot className="tabular-nums">{urg.label}</Badge>
                    </td>
                    <td className="py-3.5 pr-5 pl-4 text-right align-top whitespace-nowrap">
                      <Link href="/citas/nueva" className={buttonVariants({ variant: "outline", size: "sm" })}>Agendar refuerzo</Link>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </Card>

      <div className="table-scroll grid gap-3 overflow-y-auto md:hidden">
        {items.map((item) => {
          const urg = urgenciaBadge(item.diasRestantes);
          return (
            <Card key={item.id} className="p-4">
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0 space-y-1">
                  <p className="break-words text-sm font-semibold text-foreground">{item.clienteNombre}</p>
                  <ContactoPorVencer nombre={item.clienteNombre} telefono={item.clienteTelefono} aceptaContacto={item.aceptaContacto} />
                </div>
                <Badge variant={urg.variant} dot className="shrink-0 tabular-nums">{urg.label}</Badge>
              </div>
              <div className="mt-3 space-y-2 text-xs">
                <MetaFila label={<><MapPin className="h-3.5 w-3.5 shrink-0" aria-hidden="true" /><span>Sede</span></>}>
                  <span className="break-words">{item.sedeDireccion} · {item.municipio}</span>
                </MetaFila>
                <MetaFila label={<><Wrench className="h-3.5 w-3.5 shrink-0" aria-hidden="true" /><span>Último servicio</span></>}>
                  <span className="break-words">{item.servicioNombre} ({formatFecha(item.ultimaVisita)})</span>
                </MetaFila>
                <MetaFila label={<><CalendarClock className="h-3.5 w-3.5 shrink-0" aria-hidden="true" /><span>Próxima visita</span></>}>
                  <span className="font-medium tabular-nums">{formatFecha(item.proximaVisita)}</span>
                </MetaFila>
              </div>
              <div className="mt-3 flex justify-end border-t border-border pt-3">
                <Link href="/citas/nueva" className={cn(buttonVariants({ variant: "outline", size: "sm" }), "w-full sm:w-auto")}>
                  Agendar refuerzo
                </Link>
              </div>
            </Card>
          );
        })}
      </div>
    </>
  );
}

export function TablaPorVencerSkeleton() {
  return (
    <>
      <Card className="hidden overflow-hidden md:flex md:h-full md:min-h-0 md:flex-1 md:flex-col" aria-hidden="true">
        <div className="table-scroll min-h-0 flex-1 overflow-auto">
          <table className="w-full border-collapse text-left text-sm">
            <TablaPorVencerHead />
            <tbody className="divide-y divide-border">
              {[0, 1, 2, 3, 4, 5].map((row) => (
                <tr key={row}>
                  <td className="py-4 pr-4 pl-5 align-top"><div className="space-y-1.5"><Skeleton className="h-4 w-36" /><Skeleton className="h-3 w-28" /></div></td>
                  <td className="px-4 py-4 align-top"><div className="space-y-1.5"><Skeleton className="h-4 w-40" /><Skeleton className="h-3 w-20" /></div></td>
                  <td className="px-4 py-4 align-top"><div className="space-y-1.5"><Skeleton className="h-4 w-44" /><Skeleton className="h-3 w-28" /></div></td>
                  <td className="px-4 py-4 align-top"><Skeleton className="h-4 w-24" /></td>
                  <td className="px-4 py-4 align-top"><Skeleton shape="pill" className="h-6 w-28" /></td>
                  <td className="py-4 pr-5 pl-4 text-right align-top"><Skeleton className="ml-auto h-9 w-32" /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      <div className="table-scroll grid gap-3 overflow-y-auto md:hidden" aria-hidden="true">
        {[0, 1, 2].map((idx) => (
          <Card key={idx} className="space-y-3 p-4">
            <div className="flex items-start justify-between gap-2">
              <div className="space-y-1.5"><Skeleton className="h-4 w-40" /><Skeleton className="h-3 w-28" /></div>
              <Skeleton shape="pill" className="h-5 w-24" />
            </div>
            <Skeleton className="h-3 w-full" />
            <Skeleton className="h-3 w-4/5" />
            <div className="border-t border-border pt-3"><Skeleton className="h-9 w-full" /></div>
          </Card>
        ))}
      </div>
    </>
  );
}

"use client";

import type { ReactNode } from "react";
import { Calendar, Gift, MessageCircle, UserCheck } from "lucide-react";
import type { ReferidoDto } from "../../contracts";
import { BadgeEstadoReferido } from "./badge-estado-referido";
import { formatFecha, whatsappUrl } from "@/shared/presentation/format";
import { Badge } from "@/shared/presentation/ui/badge";
import { Button } from "@/shared/presentation/ui/button";
import { Card } from "@/shared/presentation/ui/card";
import { Skeleton } from "@/shared/presentation/ui/skeleton";
import { cn } from "@/shared/presentation/ui/utils";

export interface TablaReferidosProps {
  items: ReferidoDto[];
  onGestionar: (r: ReferidoDto) => void;
}

const COLUMNAS_REFERIDOS = [
  { label: "Referido", align: "text-left" },
  { label: "Recomendado por", align: "text-left" },
  { label: "Estado", align: "text-left" },
  { label: "Recompensa", align: "text-left" },
  { label: "Fecha", align: "text-left" },
  { label: "Acción", align: "text-right" },
] as const;

function WhatsAppReferido({ nombre, telefono }: { nombre: string; telefono: string }) {
  const href = whatsappUrl(telefono);
  if (href === "#") {
    return <span className="text-xs tabular-nums text-muted-foreground">{telefono || "Sin teléfono"}</span>;
  }
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={`Escribir por WhatsApp a ${nombre}`}
      className="inline-flex items-center gap-1 rounded-md text-xs font-medium text-muted-foreground transition-colors duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] hover:text-success focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
    >
      <MessageCircle className="h-3.5 w-3.5 shrink-0 text-success" aria-hidden="true" />
      <span className="tabular-nums">{telefono}</span>
      <span className="sr-only">(WhatsApp)</span>
    </a>
  );
}

function BadgeRecompensa({ entregada }: { entregada: boolean }) {
  return entregada ? (
    <Badge variant="success" dot>Entregada</Badge>
  ) : (
    <Badge variant="neutral" dot>Pendiente</Badge>
  );
}

function TablaReferidosHead() {
  return (
    <thead className="sticky top-0 z-10 border-b border-border bg-[color-mix(in_oklab,var(--surface-subtle)_60%,var(--card))]">
      <tr>
        {COLUMNAS_REFERIDOS.map((col) => (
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

export function TablaReferidos({ items, onGestionar }: TablaReferidosProps) {
  return (
    <>
      <Card className="hidden overflow-hidden md:flex md:h-full md:min-h-0 md:flex-1 md:flex-col">
        <div className="table-scroll min-h-0 flex-1 overflow-auto">
          <table className="w-full border-collapse text-left text-sm">
            <caption className="sr-only">Personas referidas por clientes actuales</caption>
            <TablaReferidosHead />
            <tbody className="divide-y divide-border">
              {items.map((r) => (
                <tr key={r.id} className="transition-colors duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] hover:bg-surface-subtle/35">
                  <td className="max-w-[230px] py-3.5 pr-4 pl-5 align-top">
                    <div className="min-w-0 space-y-1">
                      <p className="truncate font-medium text-foreground">{r.nombre}</p>
                      <WhatsAppReferido nombre={r.nombre} telefono={r.telefono} />
                    </div>
                  </td>
                  <td className="max-w-[240px] px-4 py-3.5 align-top">
                    <p className="truncate text-sm text-foreground">{r.referidorNombre}</p>
                    <span className="mt-0.5 inline-block rounded-md bg-surface-subtle px-1.5 py-0.5 font-mono text-[11px] font-medium text-muted-foreground">
                      {r.referidorCodigo}
                    </span>
                  </td>
                  <td className="px-4 py-3.5 align-top whitespace-nowrap">
                    <BadgeEstadoReferido estado={r.estado} />
                  </td>
                  <td className="px-4 py-3.5 align-top whitespace-nowrap">
                    <BadgeRecompensa entregada={r.recompensaEntregada} />
                  </td>
                  <td className="px-4 py-3.5 align-top whitespace-nowrap tabular-nums text-muted-foreground">
                    {formatFecha(r.createdAt)}
                  </td>
                  <td className="py-3.5 pr-5 pl-4 text-right align-top whitespace-nowrap">
                    <Button type="button" variant="outline" size="sm" onClick={() => onGestionar(r)}>
                      Gestionar
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      <div className="table-scroll grid gap-3 overflow-y-auto md:hidden">
        {items.map((r) => (
          <Card key={r.id} className="p-4">
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0 space-y-1">
                <p className="break-words text-sm font-semibold text-foreground">{r.nombre}</p>
                <WhatsAppReferido nombre={r.nombre} telefono={r.telefono} />
              </div>
              <BadgeEstadoReferido estado={r.estado} />
            </div>
            <div className="mt-3 space-y-2 text-xs">
              <MetaFila label={<><UserCheck className="h-3.5 w-3.5 shrink-0" aria-hidden="true" /><span>Recomendado por</span></>}>
                <span className="break-words">
                  {r.referidorNombre}{" "}
                  <span className="rounded bg-surface-subtle px-1.5 py-0.5 font-mono text-[11px] text-muted-foreground">
                    {r.referidorCodigo}
                  </span>
                </span>
              </MetaFila>
              <MetaFila label={<><Gift className="h-3.5 w-3.5 shrink-0" aria-hidden="true" /><span>Recompensa</span></>}>
                <BadgeRecompensa entregada={r.recompensaEntregada} />
              </MetaFila>
              <MetaFila label={<><Calendar className="h-3.5 w-3.5 shrink-0" aria-hidden="true" /><span>Fecha</span></>}>
                <span className="tabular-nums">{formatFecha(r.createdAt)}</span>
              </MetaFila>
            </div>
            <div className="mt-3 flex justify-end border-t border-border pt-3">
              <Button type="button" variant="outline" size="sm" onClick={() => onGestionar(r)} className="w-full sm:w-auto">
                Gestionar
              </Button>
            </div>
          </Card>
        ))}
      </div>
    </>
  );
}

export function TablaReferidosSkeleton() {
  return (
    <>
      <Card className="hidden overflow-hidden md:flex md:h-full md:min-h-0 md:flex-1 md:flex-col" aria-hidden="true">
        <div className="table-scroll min-h-0 flex-1 overflow-auto">
          <table className="w-full border-collapse text-left text-sm">
            <TablaReferidosHead />
            <tbody className="divide-y divide-border">
              {[0, 1, 2, 3, 4, 5].map((row) => (
                <tr key={row}>
                  <td className="py-4 pr-4 pl-5 align-top"><div className="space-y-1.5"><Skeleton className="h-4 w-36" /><Skeleton className="h-3 w-24" /></div></td>
                  <td className="px-4 py-4 align-top"><div className="space-y-1.5"><Skeleton className="h-4 w-40" /><Skeleton className="h-4 w-20" /></div></td>
                  <td className="px-4 py-4 align-top"><Skeleton shape="pill" className="h-5 w-24" /></td>
                  <td className="px-4 py-4 align-top"><Skeleton shape="pill" className="h-5 w-24" /></td>
                  <td className="px-4 py-4 align-top"><Skeleton className="h-4 w-24" /></td>
                  <td className="py-4 pr-5 pl-4 text-right align-top"><Skeleton className="ml-auto h-9 w-24" /></td>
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
              <div className="space-y-1.5"><Skeleton className="h-4 w-40" /><Skeleton className="h-3 w-24" /></div>
              <Skeleton shape="pill" className="h-5 w-24" />
            </div>
            <Skeleton className="h-3 w-48" />
            <div className="border-t border-border pt-3"><Skeleton className="h-9 w-full" /></div>
          </Card>
        ))}
      </div>
    </>
  );
}

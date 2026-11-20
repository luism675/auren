"use client";

import type { ReactNode } from "react";
import { MessageCircle, Star, User, Wrench } from "lucide-react";
import type { ValoracionDto } from "../../contracts";
import { formatFecha, formatFechaHora, whatsappUrl } from "@/shared/presentation/format";
import { Badge } from "@/shared/presentation/ui/badge";
import { Button } from "@/shared/presentation/ui/button";
import { Card } from "@/shared/presentation/ui/card";
import { Skeleton } from "@/shared/presentation/ui/skeleton";
import { cn } from "@/shared/presentation/ui/utils";

export interface TablaValoracionesProps {
  items: ValoracionDto[];
  atendiendoId: string | null;
  onAtender: (v: ValoracionDto) => void;
}

const COLUMNAS_VALORACIONES = [
  { label: "# Orden", align: "text-left" },
  { label: "Cliente", align: "text-left" },
  { label: "Servicio y técnico", align: "text-left" },
  { label: "Calificación", align: "text-left" },
  { label: "Comentario", align: "text-left" },
  { label: "Seguimiento", align: "text-left" },
  { label: "Acción", align: "text-right" },
] as const;

function WhatsAppCliente({ nombre, telefono }: { nombre: string; telefono: string }) {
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

function CalificacionCell({ conforme, puntaje }: { conforme: boolean; puntaje: number | null }) {
  return (
    <div className="space-y-1.5">
      {puntaje !== null ? (
        <div className="inline-flex items-center gap-1.5" aria-label={`Calificación: ${puntaje} de 5`}>
          <div className="inline-flex items-center gap-0.5" aria-hidden="true">
            {[1, 2, 3, 4, 5].map((n) => (
              <Star key={n} className={cn("h-3.5 w-3.5", n <= puntaje ? "fill-warning text-warning" : "text-input")} />
            ))}
          </div>
          <span className="text-xs font-medium tabular-nums text-muted-foreground">{puntaje}/5</span>
        </div>
      ) : (
        <p className="text-xs text-muted-foreground">Sin puntaje</p>
      )}
      <div>
        <Badge variant={conforme ? "success" : "destructive"} dot>
          {conforme ? "Conforme" : "Reportó novedad"}
        </Badge>
      </div>
    </div>
  );
}

function SeguimientoCell({ atendidaEn }: { atendidaEn: string | null }) {
  if (!atendidaEn) return <Badge variant="warning" dot>Sin atender</Badge>;
  return (
    <div className="space-y-1">
      <Badge variant="success" dot>Atendida</Badge>
      <p className="text-xs whitespace-nowrap text-muted-foreground">{formatFecha(atendidaEn)}</p>
    </div>
  );
}

function AccionValoracion({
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
    <Button type="button" variant="outline" size="sm" disabled={guardando} onClick={() => onAtender(valoracion)}>
      {guardando ? "Guardando..." : "Marcar atendida"}
    </Button>
  );
}

function TablaValoracionesHead() {
  return (
    <thead className="sticky top-0 z-10 border-b border-border bg-[color-mix(in_oklab,var(--surface-subtle)_60%,var(--card))]">
      <tr>
        {COLUMNAS_VALORACIONES.map((col) => (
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

export function TablaValoraciones({ items, atendiendoId, onAtender }: TablaValoracionesProps) {
  return (
    <>
      <Card className="hidden overflow-hidden md:flex md:h-full md:min-h-0 md:flex-1 md:flex-col">
        <div className="table-scroll min-h-0 flex-1 overflow-auto">
          <table className="w-full border-collapse text-left text-sm">
            <caption className="sr-only">Valoraciones recibidas de clientes</caption>
            <TablaValoracionesHead />
            <tbody className="divide-y divide-border">
              {items.map((v) => (
                <tr key={v.id} className="transition-colors duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] hover:bg-surface-subtle/35">
                  <td className="py-3.5 pr-4 pl-5 align-top whitespace-nowrap font-mono text-xs font-medium text-foreground">
                    #{v.ordenNumero}
                  </td>
                  <td className="max-w-[200px] px-4 py-3.5 align-top">
                    <div className="min-w-0 space-y-1">
                      <p className="truncate font-medium text-foreground">{v.clienteNombre}</p>
                      <WhatsAppCliente nombre={v.clienteNombre} telefono={v.clienteTelefono} />
                    </div>
                  </td>
                  <td className="max-w-[220px] px-4 py-3.5 align-top">
                    <p className="truncate text-sm text-foreground">{v.servicioNombre}</p>
                    <p className="mt-0.5 truncate text-xs text-muted-foreground">{v.tecnicoNombre ?? "Sin técnico"}</p>
                  </td>
                  <td className="px-4 py-3.5 align-top whitespace-nowrap">
                    <CalificacionCell conforme={v.conforme} puntaje={v.puntaje} />
                  </td>
                  <td className="max-w-[260px] px-4 py-3.5 align-top">
                    <p className={cn("text-sm break-words", v.comentario ? "text-foreground/90" : "text-muted-foreground")}>
                      {v.comentario ?? "Sin comentario"}
                    </p>
                    <p className="mt-1 text-xs text-muted-foreground">{formatFechaHora(v.createdAt)}</p>
                  </td>
                  <td className="px-4 py-3.5 align-top"><SeguimientoCell atendidaEn={v.atendidaEn} /></td>
                  <td className="py-3.5 pr-5 pl-4 text-right align-top whitespace-nowrap">
                    <AccionValoracion valoracion={v} atendiendoId={atendiendoId} onAtender={onAtender} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      <div className="table-scroll grid gap-3 overflow-y-auto md:hidden">
        {items.map((v) => (
          <Card key={v.id} className="p-4">
            <div className="flex items-center justify-between gap-2">
              <span className="font-mono text-xs font-medium text-muted-foreground">#{v.ordenNumero}</span>
              <SeguimientoCell atendidaEn={v.atendidaEn} />
            </div>
            <div className="mt-2.5 flex flex-wrap items-start justify-between gap-2">
              <div className="min-w-0 space-y-1">
                <p className="break-words text-sm font-semibold text-foreground">{v.clienteNombre}</p>
                <WhatsAppCliente nombre={v.clienteNombre} telefono={v.clienteTelefono} />
              </div>
              <CalificacionCell conforme={v.conforme} puntaje={v.puntaje} />
            </div>
            <div className="mt-3 space-y-2 text-xs">
              <MetaFila label={<><Wrench className="h-3.5 w-3.5 shrink-0" aria-hidden="true" /><span>Servicio</span></>}>
                <span className="break-words">{v.servicioNombre}</span>
              </MetaFila>
              <MetaFila label={<><User className="h-3.5 w-3.5 shrink-0" aria-hidden="true" /><span>Técnico</span></>}>
                <span>{v.tecnicoNombre ?? "Sin técnico"}</span>
              </MetaFila>
              <div className="rounded-xl border border-border bg-surface-subtle/40 px-3 py-2">
                <p className={cn("text-xs break-words", v.comentario ? "text-foreground" : "text-muted-foreground")}>
                  {v.comentario ?? "Sin comentario"}
                </p>
                <p className="mt-1 text-[11px] text-muted-foreground">{formatFechaHora(v.createdAt)}</p>
              </div>
            </div>
            {v.atendidaEn === null ? (
              <div className="mt-3 flex justify-end border-t border-border pt-3">
                <AccionValoracion valoracion={v} atendiendoId={atendiendoId} onAtender={onAtender} />
              </div>
            ) : null}
          </Card>
        ))}
      </div>
    </>
  );
}

export function TablaValoracionesSkeleton() {
  return (
    <>
      <Card className="hidden overflow-hidden md:flex md:h-full md:min-h-0 md:flex-1 md:flex-col" aria-hidden="true">
        <div className="table-scroll min-h-0 flex-1 overflow-auto">
          <table className="w-full border-collapse text-left text-sm">
            <TablaValoracionesHead />
            <tbody className="divide-y divide-border">
              {[0, 1, 2, 3, 4, 5].map((row) => (
                <tr key={row}>
                  <td className="py-4 pr-4 pl-5 align-top"><Skeleton className="h-4 w-12" /></td>
                  <td className="px-4 py-4 align-top"><div className="space-y-1.5"><Skeleton className="h-4 w-36" /><Skeleton className="h-3 w-24" /></div></td>
                  <td className="px-4 py-4 align-top"><div className="space-y-1.5"><Skeleton className="h-4 w-40" /><Skeleton className="h-3 w-24" /></div></td>
                  <td className="px-4 py-4 align-top"><div className="space-y-1.5"><Skeleton className="h-4 w-24" /><Skeleton shape="pill" className="h-5 w-24" /></div></td>
                  <td className="px-4 py-4 align-top"><div className="space-y-1.5"><Skeleton className="h-4 w-48" /><Skeleton className="h-3 w-28" /></div></td>
                  <td className="px-4 py-4 align-top"><Skeleton shape="pill" className="h-5 w-24" /></td>
                  <td className="py-4 pr-5 pl-4 text-right align-top"><Skeleton className="ml-auto h-9 w-28" /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      <div className="table-scroll grid gap-3 overflow-y-auto md:hidden" aria-hidden="true">
        {[0, 1, 2].map((idx) => (
          <Card key={idx} className="space-y-3 p-4">
            <div className="flex items-center justify-between"><Skeleton className="h-4 w-14" /><Skeleton shape="pill" className="h-5 w-24" /></div>
            <Skeleton className="h-4 w-40" />
            <Skeleton className="h-12 w-full" />
            <div className="border-t border-border pt-3"><Skeleton className="h-9 w-36" /></div>
          </Card>
        ))}
      </div>
    </>
  );
}

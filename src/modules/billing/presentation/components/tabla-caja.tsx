"use client";

import type { ReactNode } from "react";
import { Calendar, CreditCard, Eye, Receipt } from "lucide-react";
import type { MovimientoCajaDto } from "../../contracts";
import { BadgeEstadoCobro, etiquetaMetodoPago } from "./badge-estado-cobro";
import { BadgeEstadoOrden } from "@/modules/workorders/ui";
import { formatCop, formatFechaHora } from "@/shared/presentation/format";
import { Button } from "@/shared/presentation/ui/button";
import { Card } from "@/shared/presentation/ui/card";
import { Skeleton } from "@/shared/presentation/ui/skeleton";
import { cn } from "@/shared/presentation/ui/utils";

export interface TablaCajaProps {
  items: MovimientoCajaDto[];
  onRegistrarPago: (m: MovimientoCajaDto) => void;
  onVerDetalle: (m: MovimientoCajaDto) => void;
}

const COLUMNAS_CAJA = [
  { label: "# Orden", align: "text-left" },
  { label: "Cliente y servicio", align: "text-left" },
  { label: "Estado cita", align: "text-left" },
  { label: "Estado caja", align: "text-left" },
  { label: "Método y referencia", align: "text-left" },
  { label: "Factura", align: "text-left" },
  { label: "Valor", align: "text-right" },
  { label: "Acciones", align: "text-right" },
] as const;

function TablaCajaHead() {
  return (
    <thead className="sticky top-0 z-10 border-b border-border bg-[color-mix(in_oklab,var(--surface-subtle)_60%,var(--card))]">
      <tr>
        {COLUMNAS_CAJA.map((col) => (
          <th
            key={col.label}
            scope="col"
            className={cn(
              "px-4 py-3 text-xs font-medium whitespace-nowrap text-muted-foreground first:pl-5 last:pr-5",
              col.align,
            )}
          >
            {col.label}
          </th>
        ))}
      </tr>
    </thead>
  );
}

function AccionesMovimiento({
  movimiento,
  onRegistrarPago,
  onVerDetalle,
}: {
  movimiento: MovimientoCajaDto;
  onRegistrarPago: (m: MovimientoCajaDto) => void;
  onVerDetalle: (m: MovimientoCajaDto) => void;
}) {
  if (movimiento.estadoCaja === "PENDIENTE") {
    return (
      <div className="flex flex-wrap items-center justify-end gap-1.5">
        <Button
          type="button"
          variant="ghost"
          size="sm"
          onClick={() => onVerDetalle(movimiento)}
          aria-label={`Ver detalle de la orden #${movimiento.ordenNumero}`}
        >
          <Eye className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span>Ver</span>
        </Button>
        <Button type="button" variant="primary" size="sm" onClick={() => onRegistrarPago(movimiento)}>
          <CreditCard className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span>Registrar pago</span>
        </Button>
      </div>
    );
  }

  return (
    <div className="flex items-center justify-end">
      <Button type="button" variant="outline" size="sm" onClick={() => onVerDetalle(movimiento)}>
        <Eye className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
        <span>{movimiento.estadoCaja === "PAGADO" ? "Ver / Factura" : "Ver detalle"}</span>
      </Button>
    </div>
  );
}

function MetaFila({ label, children }: { label: ReactNode; children: ReactNode }) {
  return (
    <div className="flex items-center justify-between gap-2">
      <span className="inline-flex items-center gap-1.5">{label}</span>
      <span className="text-right">{children}</span>
    </div>
  );
}

export function TablaCaja({ items, onRegistrarPago, onVerDetalle }: TablaCajaProps) {
  return (
    <>
      <Card className="hidden overflow-hidden md:flex md:h-full md:min-h-0 md:flex-1 md:flex-col">
        <div className="table-scroll min-h-0 flex-1 overflow-auto">
          <table className="w-full border-collapse text-left text-sm">
            <caption className="sr-only">Movimientos de caja, cartera y facturación</caption>
            <TablaCajaHead />
            <tbody className="divide-y divide-border">
              {items.map((m) => (
                <tr
                  key={m.id}
                  className="transition-colors duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] hover:bg-surface-subtle/35"
                >
                  <td className="py-3.5 pr-4 pl-5 align-top whitespace-nowrap font-mono text-xs font-medium text-foreground">
                    #{m.ordenNumero}
                  </td>
                  <td className="max-w-[290px] px-4 py-3.5 align-top">
                    <div className="min-w-0 space-y-0.5">
                      <p className="truncate font-medium text-foreground">{m.clienteNombre}</p>
                      <p className="truncate text-xs text-foreground/85">{m.servicioNombre}</p>
                      <p className="text-xs text-muted-foreground">{formatFechaHora(m.fechaServicio)}</p>
                    </div>
                  </td>
                  <td className="px-4 py-3.5 align-top whitespace-nowrap">
                    <BadgeEstadoOrden estado={m.ordenEstado} />
                  </td>
                  <td className="px-4 py-3.5 align-top whitespace-nowrap">
                    <BadgeEstadoCobro estado={m.estadoCaja} />
                  </td>
                  <td className="px-4 py-3.5 align-top whitespace-nowrap">
                    <p className={cn("text-sm", m.metodo ? "font-medium text-foreground" : "text-muted-foreground")}>
                      {etiquetaMetodoPago(m.metodo)}
                    </p>
                    {m.referencia ? <p className="text-xs text-muted-foreground">{m.referencia}</p> : null}
                  </td>
                  <td className="px-4 py-3.5 align-top whitespace-nowrap">
                    {m.numeroFactura ? (
                      <span className="font-mono text-xs font-medium text-foreground">{m.numeroFactura}</span>
                    ) : (
                      <span className="text-xs text-muted-foreground">Sin factura</span>
                    )}
                  </td>
                  <td className="px-4 py-3.5 align-top text-right whitespace-nowrap font-semibold tabular-nums text-foreground">
                    {formatCop(m.valor)}
                  </td>
                  <td className="py-3.5 pr-5 pl-4 align-top whitespace-nowrap">
                    <AccionesMovimiento movimiento={m} onRegistrarPago={onRegistrarPago} onVerDetalle={onVerDetalle} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      <div className="table-scroll grid gap-3 overflow-y-auto md:hidden">
        {items.map((m) => (
          <Card key={m.id} className="p-4">
            <div className="flex items-center justify-between gap-2">
              <span className="font-mono text-xs font-medium text-muted-foreground">#{m.ordenNumero}</span>
              <BadgeEstadoCobro estado={m.estadoCaja} />
            </div>

            <div className="mt-2.5 min-w-0 space-y-1">
              <p className="break-words text-sm font-semibold text-foreground">{m.clienteNombre}</p>
              <p className="break-words text-xs text-foreground/85">{m.servicioNombre}</p>
            </div>

            <div className="mt-3 space-y-2 text-xs text-muted-foreground">
              <MetaFila label="Estado cita">
                <BadgeEstadoOrden estado={m.ordenEstado} />
              </MetaFila>
              <MetaFila
                label={
                  <>
                    <Calendar className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    <span>Servicio</span>
                  </>
                }
              >
                <span className="text-foreground">{formatFechaHora(m.fechaServicio)}</span>
              </MetaFila>
              <MetaFila
                label={
                  <>
                    <CreditCard className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    <span>Método</span>
                  </>
                }
              >
                <span className="text-foreground">
                  {etiquetaMetodoPago(m.metodo)}
                  {m.referencia ? ` · ${m.referencia}` : ""}
                </span>
              </MetaFila>
              <MetaFila
                label={
                  <>
                    <Receipt className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    <span>Factura</span>
                  </>
                }
              >
                {m.numeroFactura ? (
                  <span className="font-mono font-medium text-foreground">{m.numeroFactura}</span>
                ) : (
                  <span>Sin factura</span>
                )}
              </MetaFila>
            </div>

            <div className="mt-3 flex flex-wrap items-center justify-between gap-2.5 border-t border-border pt-3">
              <div>
                <p className="text-[11px] text-muted-foreground">Valor</p>
                <p className="text-sm font-semibold tabular-nums text-foreground">{formatCop(m.valor)}</p>
              </div>
              <AccionesMovimiento movimiento={m} onRegistrarPago={onRegistrarPago} onVerDetalle={onVerDetalle} />
            </div>
          </Card>
        ))}
      </div>
    </>
  );
}

export function TablaCajaSkeleton() {
  return (
    <>
      <Card className="hidden overflow-hidden md:flex md:h-full md:min-h-0 md:flex-1 md:flex-col" aria-hidden="true">
        <div className="table-scroll min-h-0 flex-1 overflow-auto">
          <table className="w-full border-collapse text-left text-sm">
            <TablaCajaHead />
            <tbody className="divide-y divide-border">
              {[0, 1, 2, 3, 4, 5].map((row) => (
                <tr key={row}>
                  <td className="py-4 pr-4 pl-5 align-top"><Skeleton className="h-4 w-12" /></td>
                  <td className="px-4 py-4 align-top">
                    <div className="space-y-1.5">
                      <Skeleton className="h-4 w-36" />
                      <Skeleton className="h-3 w-44" />
                      <Skeleton className="h-3 w-28" />
                    </div>
                  </td>
                  <td className="px-4 py-4 align-top"><Skeleton shape="pill" className="h-6 w-24" /></td>
                  <td className="px-4 py-4 align-top"><Skeleton shape="pill" className="h-6 w-24" /></td>
                  <td className="px-4 py-4 align-top"><Skeleton className="h-4 w-24" /></td>
                  <td className="px-4 py-4 align-top"><Skeleton className="h-4 w-20" /></td>
                  <td className="px-4 py-4 align-top text-right"><Skeleton className="ml-auto h-4 w-20" /></td>
                  <td className="py-4 pr-5 pl-4 align-top text-right"><Skeleton className="ml-auto h-8 w-28" /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      <div className="table-scroll grid gap-3 overflow-y-auto md:hidden" aria-hidden="true">
        {[0, 1, 2].map((idx) => (
          <Card key={idx} className="space-y-3 p-4">
            <div className="flex items-center justify-between">
              <Skeleton className="h-4 w-14" />
              <Skeleton shape="pill" className="h-5 w-24" />
            </div>
            <Skeleton className="h-4 w-44" />
            <Skeleton className="h-3 w-36" />
            <div className="flex items-center justify-between border-t border-border pt-3">
              <Skeleton className="h-5 w-24" />
              <Skeleton className="h-9 w-32" />
            </div>
          </Card>
        ))}
      </div>
    </>
  );
}

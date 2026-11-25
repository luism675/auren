"use client";

import { Calendar, ExternalLink, MapPin, MessageCircle, User, Wrench } from "lucide-react";
import type { OrdenListaDto } from "../../contracts";
import { formatCop, formatFechaHora, whatsappUrl } from "@/shared/presentation/format";
import { Card } from "@/shared/presentation/ui/card";
import { BadgeEstadoOrden } from "./badge-estado-orden";
import { BadgeEstadoPagoOrden, etiquetaMetodoPagoOrden } from "./etiquetas-pago-cita";
import { COLUMNAS_CITAS } from "./tabla-citas-skeleton";

export { TablaCitasSkeleton } from "./tabla-citas-skeleton";

export interface TablaCitasProps {
  items: OrdenListaDto[];
}

function WhatsAppLink({ nombre, telefono }: { nombre: string; telefono: string }) {
  const href = whatsappUrl(telefono);
  if (href === "#") return null;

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

function MapsLink({ linkMaps, clienteNombre }: { linkMaps: string | null; clienteNombre: string }) {
  if (!linkMaps) return null;

  return (
    <a
      href={linkMaps}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={`Abrir ubicación de ${clienteNombre} en Google Maps`}
      className="inline-flex shrink-0 items-center gap-1 rounded-md text-xs font-medium text-primary transition-colors duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
    >
      <MapPin className="h-3 w-3 shrink-0" aria-hidden="true" />
      <span>Maps</span>
      <ExternalLink className="h-3 w-3 shrink-0" aria-hidden="true" />
    </a>
  );
}

function CeldaPagoValor({ orden }: { orden: OrdenListaDto }) {
  const total = orden.totalFinal ?? orden.valorCotizado;
  return (
    <div className="flex flex-col items-end gap-1">
      <div className="flex items-baseline gap-1.5">
        {orden.descuentoValor > 0 && orden.valorCotizado !== null ? (
          <span className="text-xs text-muted-foreground line-through tabular-nums">
            {formatCop(orden.valorCotizado)}
          </span>
        ) : null}
        <span className="font-medium tabular-nums text-foreground">{formatCop(total)}</span>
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

export function TablaCitas({ items }: TablaCitasProps) {
  return (
    <>
      <Card className="hidden overflow-hidden md:flex md:h-full md:min-h-0 md:flex-1 md:flex-col">
        <div className="table-scroll min-h-0 flex-1 overflow-auto">
          <table className="w-full border-collapse text-left text-sm">
            <caption className="sr-only">Listado de citas y órdenes de servicio</caption>
            <thead className="sticky top-0 z-10 border-b border-border bg-[color-mix(in_oklab,var(--surface-subtle)_60%,var(--card))]">
              <tr>
                {COLUMNAS_CITAS.map((col) => (
                  <th
                    key={col.label}
                    scope="col"
                    className={`px-4 py-3 text-xs font-medium whitespace-nowrap text-muted-foreground ${col.align}`}
                  >
                    {col.label}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {items.map((orden) => {
                const sedeTitulo = orden.sede.nombre
                  ? `${orden.sede.municipio} · ${orden.sede.nombre}`
                  : orden.sede.municipio;

                return (
                  <tr
                    key={orden.id}
                    className="transition-colors duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] hover:bg-surface-subtle/35"
                  >
                    <td className="px-4 py-3.5 align-top whitespace-nowrap font-mono text-xs font-medium text-foreground">
                      #{orden.numero}
                    </td>
                    <td className="px-4 py-3.5 align-top whitespace-nowrap text-sm text-foreground">
                      {formatFechaHora(orden.fechaProgramada)}
                    </td>
                    <td className="px-4 py-3.5 align-top">
                      <div className="flex flex-col items-start gap-0.5">
                        <span className="font-medium text-foreground">{orden.cliente.nombre}</span>
                        <WhatsAppLink nombre={orden.cliente.nombre} telefono={orden.cliente.telefono} />
                      </div>
                    </td>
                    <td className="max-w-[320px] px-4 py-3.5 align-top">
                      <div className="flex flex-col items-start gap-0.5">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-medium text-foreground">{sedeTitulo}</span>
                          <MapsLink linkMaps={orden.sede.linkMaps} clienteNombre={orden.cliente.nombre} />
                        </div>
                        <span className="break-words text-xs text-muted-foreground">{orden.sede.direccion}</span>
                      </div>
                    </td>
                    <td className="px-4 py-3.5 align-top text-foreground">{orden.servicio.nombre}</td>
                    <td className="px-4 py-3.5 align-top whitespace-nowrap">
                      {orden.tecnico ? (
                        <span className="text-foreground">{orden.tecnico.nombre}</span>
                      ) : (
                        <span className="text-muted-foreground">Sin asignar</span>
                      )}
                    </td>
                    <td className="px-4 py-3.5 align-top whitespace-nowrap">
                      <BadgeEstadoOrden estado={orden.estado} />
                    </td>
                    <td className="px-4 py-3.5 align-top text-right whitespace-nowrap">
                      <CeldaPagoValor orden={orden} />
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </Card>

      <div className="grid gap-3 md:hidden">
        {items.map((orden) => {
          const sedeTitulo = orden.sede.nombre
            ? `${orden.sede.municipio} · ${orden.sede.nombre}`
            : orden.sede.municipio;
          const total = orden.totalFinal ?? orden.valorCotizado;

          return (
            <Card key={orden.id} className="p-4">
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono text-xs font-medium text-muted-foreground">#{orden.numero}</span>
                <BadgeEstadoOrden estado={orden.estado} />
              </div>

              <div className="mt-2.5 min-w-0 space-y-1">
                <p className="break-words text-sm font-semibold text-foreground">{orden.cliente.nombre}</p>
                <WhatsAppLink nombre={orden.cliente.nombre} telefono={orden.cliente.telefono} />
              </div>

              <div className="mt-3 space-y-1.5 text-xs text-muted-foreground">
                <div className="flex items-center gap-2">
                  <Calendar className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  <span className="text-foreground">{formatFechaHora(orden.fechaProgramada)}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Wrench className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  <span className="min-w-0 break-words text-foreground">{orden.servicio.nombre}</span>
                </div>
                <div className="flex items-start gap-2">
                  <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  <div className="min-w-0 flex-1 space-y-0.5">
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
                      <span className="font-medium text-foreground">{sedeTitulo}</span>
                      <MapsLink linkMaps={orden.sede.linkMaps} clienteNombre={orden.cliente.nombre} />
                    </div>
                    <p className="break-words">{orden.sede.direccion}</p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <User className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  <span>{orden.tecnico ? <span className="text-foreground">{orden.tecnico.nombre}</span> : "Sin asignar"}</span>
                </div>
              </div>

              <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-border pt-3">
                <BadgeEstadoPagoOrden estado={orden.estadoPago} />
                <div className="text-right">
                  <p className="text-sm font-semibold tabular-nums text-foreground">{formatCop(total)}</p>
                  {orden.estadoPago === "PARCIAL" ? (
                    <p className="text-[11px] text-muted-foreground tabular-nums">
                      Abono {formatCop(orden.valorPagado)} · Saldo {formatCop(orden.saldoPendiente)}
                    </p>
                  ) : null}
                </div>
              </div>
            </Card>
          );
        })}
      </div>
    </>
  );
}

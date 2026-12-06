"use client";

import Link from "next/link";
import {
  Calendar,
  CalendarClock,
  ExternalLink,
  FileText,
  MapPin,
  MessageCircle,
  User,
  Wrench,
} from "lucide-react";
import type { OrdenListaDto } from "../../contracts";
import { BadgeEstadoOrden } from "./badge-estado-orden";
import { BadgeEstadoPagoOrden, etiquetaMetodoPagoOrden } from "./etiquetas-pago-cita";
import { formatCop, formatFecha, formatFechaHora, whatsappUrl } from "@/shared/presentation/format";
import { Button, buttonVariants } from "@/shared/presentation/ui/button";
import { Dialog } from "@/shared/presentation/ui/dialog";

export interface ModalDetalleCitaProps {
  orden: OrdenListaDto | null;
  onClose: () => void;
}

export function ModalDetalleCita({ orden, onClose }: ModalDetalleCitaProps) {
  const waHref = orden ? whatsappUrl(orden.cliente.telefono) : "#";
  const sedeTitulo = orden
    ? orden.sede.nombre
      ? `${orden.sede.nombre} · ${orden.sede.municipio}`
      : orden.sede.municipio
    : "";

  return (
    <Dialog
      open={orden !== null}
      onClose={onClose}
      title={orden ? `Cita #${orden.numero}` : "Detalle de la cita"}
      description={orden ? orden.cliente.nombre : undefined}
      size="md"
    >
      {orden ? (
        <div className="flex flex-col gap-4">
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border bg-surface-subtle/45 px-4 py-3">
            <div className="flex items-center gap-2.5">
              <span className="font-mono text-sm font-semibold tabular-nums text-foreground">
                #{orden.numero}
              </span>
              <BadgeEstadoOrden estado={orden.estado} />
            </div>
            <div className="inline-flex items-center gap-1.5 text-sm font-medium text-foreground">
              <Calendar className="size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
              <span>{formatFechaHora(orden.fechaProgramada)}</span>
            </div>
          </div>

          <dl className="grid gap-3 text-sm">
            <div className="min-w-0 rounded-xl border border-border bg-card p-3.5">
              <dt className="text-xs font-medium text-muted-foreground">Cliente</dt>
              <dd className="mt-1 flex flex-wrap items-center justify-between gap-2">
                <span dir="auto" className="min-w-0 font-semibold text-foreground [overflow-wrap:anywhere]">
                  {orden.cliente.nombre}
                </span>
                {waHref !== "#" ? (
                  <a
                    href={waHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`Escribir por WhatsApp a ${orden.cliente.nombre}`}
                    className="inline-flex shrink-0 items-center gap-1.5 rounded-lg text-xs font-medium text-success transition-colors duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    <MessageCircle className="size-3.5 shrink-0" aria-hidden="true" />
                    <span className="tabular-nums">{orden.cliente.telefono}</span>
                    <span>· WhatsApp</span>
                  </a>
                ) : (
                  <span className="text-xs tabular-nums text-muted-foreground">
                    {orden.cliente.telefono}
                  </span>
                )}
              </dd>
            </div>

            <div className="min-w-0 rounded-xl border border-border bg-card p-3.5">
              <dt className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
                <MapPin className="size-3.5 shrink-0" aria-hidden="true" />
                <span>Sede</span>
              </dt>
              <dd className="mt-1 flex flex-col gap-1">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span dir="auto" className="min-w-0 font-medium text-foreground [overflow-wrap:anywhere]">
                    {sedeTitulo}
                  </span>
                  {orden.sede.linkMaps ? (
                    <a
                      href={orden.sede.linkMaps}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={`Abrir ubicación de ${orden.cliente.nombre} en Google Maps`}
                      className="inline-flex shrink-0 items-center gap-1 rounded-lg text-xs font-medium text-primary transition-colors duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    >
                      <span>Abrir en Google Maps</span>
                      <ExternalLink className="size-3 shrink-0" aria-hidden="true" />
                    </a>
                  ) : null}
                </div>
                <p dir="auto" className="min-w-0 text-xs text-muted-foreground [overflow-wrap:anywhere]">
                  {orden.sede.direccion}
                </p>
              </dd>
            </div>

            <div className="min-w-0 rounded-xl border border-border bg-card p-3.5">
              <dt className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
                <Wrench className="size-3.5 shrink-0" aria-hidden="true" />
                <span>Servicio</span>
              </dt>
              <dd className="mt-1 flex flex-wrap items-center justify-between gap-2">
                <span dir="auto" className="min-w-0 font-medium text-foreground [overflow-wrap:anywhere]">
                  {orden.servicio.nombre}
                </span>
              </dd>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div className="min-w-0 rounded-xl border border-border bg-card p-3.5">
                <dt className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
                  <User className="size-3.5 shrink-0" aria-hidden="true" />
                  <span>Técnico asignado</span>
                </dt>
                <dd dir="auto" className="mt-1 min-w-0 font-medium text-foreground [overflow-wrap:anywhere]">
                  {orden.tecnico ? (
                    orden.tecnico.nombre
                  ) : (
                    <span className="text-muted-foreground">Sin asignar</span>
                  )}
                </dd>
              </div>

              <div className="min-w-0 rounded-xl border border-border bg-card p-3.5">
                <dt className="text-xs font-medium text-muted-foreground">Total y pago</dt>
                <dd className="mt-1 flex flex-col gap-1">
                  <p className="font-semibold tabular-nums text-foreground">
                    {formatCop(orden.totalFinal ?? orden.valorCotizado)}
                  </p>
                  {orden.descuentoValor > 0 ? (
                    <p className="min-w-0 text-xs text-success tabular-nums [overflow-wrap:anywhere]">
                      Descuento: -{formatCop(orden.descuentoValor)}
                      {orden.cuponCodigo ? ` (${orden.cuponCodigo})` : ""}
                    </p>
                  ) : null}
                  <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
                    <BadgeEstadoPagoOrden estado={orden.estadoPago} />
                    <span className="text-xs text-muted-foreground">
                      {etiquetaMetodoPagoOrden(orden.metodoPagoAcordado)}
                    </span>
                  </div>
                  {orden.estadoPago === "PARCIAL" ? (
                    <p className="text-xs text-muted-foreground tabular-nums">
                      Abonado: {formatCop(orden.valorPagado)} · Saldo: {formatCop(orden.saldoPendiente)}
                    </p>
                  ) : null}
                </dd>
              </div>
            </div>

            <div className="min-w-0 rounded-xl border border-border bg-card p-3.5">
              <dt className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
                <CalendarClock className="size-3.5 shrink-0" aria-hidden="true" />
                <span>Próxima visita sugerida</span>
              </dt>
              <dd className="mt-1 font-medium text-foreground">
                {formatFecha(orden.proximaVisita)}
              </dd>
            </div>

            <div className="min-w-0 rounded-xl border border-border bg-card p-3.5">
              <dt className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
                <FileText className="size-3.5 shrink-0" aria-hidden="true" />
                <span>Observaciones</span>
              </dt>
              <dd
                dir="auto"
                className="mt-1 max-w-[75ch] whitespace-pre-line leading-5 text-foreground [overflow-wrap:anywhere]"
              >
                {orden.observaciones?.trim() ? (
                  orden.observaciones
                ) : (
                  <span className="text-muted-foreground">Sin observaciones registradas</span>
                )}
              </dd>
            </div>
          </dl>

          <div className="flex flex-wrap items-center justify-end gap-2 border-t border-border pt-4">
            <Link
              href={`/citas?cita=${encodeURIComponent(orden.id)}`}
              className={buttonVariants({ variant: "primary" })}
            >
              Gestionar cita
            </Link>
            <Button variant="outline" onClick={onClose}>
              Cerrar
            </Button>
          </div>
        </div>
      ) : null}
    </Dialog>
  );
}

"use client";

import {
  CalendarClock,
  ExternalLink,
  FileText,
  MapPin,
  MessageCircle,
  User,
  Wrench,
} from "lucide-react";
import { formatCop, formatFecha, whatsappUrl } from "@/shared/presentation/format";
import type { OrdenListaDto } from "../../contracts";
import { BadgeEstadoPagoOrden, etiquetaMetodoPagoOrden } from "./etiquetas-pago-cita";
import { RegistroCampoCita } from "./registro-campo-cita";
import { Separator } from "./ui-primitivos-citas";

export function ResumenDetalleCita({ orden }: { orden: OrdenListaDto }) {
  const waHref = whatsappUrl(orden.cliente.telefono);
  const sedeTitulo = orden.sede.nombre
    ? `${orden.sede.nombre} · ${orden.sede.municipio}`
    : orden.sede.municipio;
  const total = orden.totalFinal ?? orden.valorCotizado;
  const tieneRegistroCampo = Boolean(orden.inicioReal || orden.finReal);

  return (
    <div className="flex flex-col gap-5">
      <section className="flex flex-col gap-3">
        <div className="flex items-center justify-between gap-2">
          <h3 className="text-xs font-medium tracking-wide text-muted-foreground uppercase">
            Cliente y contacto
          </h3>
          {waHref !== "#" ? (
            <a
              href={waHref}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`Escribir por WhatsApp a ${orden.cliente.nombre}`}
              className="inline-flex items-center gap-1.5 rounded-md text-xs font-medium text-success transition-colors hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <MessageCircle className="size-3.5 shrink-0" aria-hidden="true" />
              <span className="tabular-nums">{orden.cliente.telefono}</span>
              <span>· WhatsApp</span>
            </a>
          ) : null}
        </div>

        <div className="flex flex-col gap-1 rounded-xl border border-border bg-card p-3.5">
          <span dir="auto" className="text-sm font-semibold text-foreground wrap-anywhere">
            {orden.cliente.nombre}
          </span>
          {waHref === "#" ? (
            <span className="text-xs text-muted-foreground tabular-nums">
              {orden.cliente.telefono}
            </span>
          ) : null}
        </div>
      </section>

      <Separator />

      {tieneRegistroCampo ? (
        <>
          <RegistroCampoCita orden={orden} />
          <Separator />
        </>
      ) : null}

      <section className="flex flex-col gap-3">
        <div className="flex items-center justify-between gap-2">
          <h3 className="text-xs font-medium tracking-wide text-muted-foreground uppercase">
            Sede y ubicación
          </h3>
          {orden.sede.linkMaps ? (
            <a
              href={orden.sede.linkMaps}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`Abrir ubicación de ${orden.cliente.nombre} en Google Maps`}
              className="inline-flex items-center gap-1 rounded-md text-xs font-medium text-primary transition-colors hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <span>Abrir en Google Maps</span>
              <ExternalLink className="size-3 shrink-0" aria-hidden="true" />
            </a>
          ) : null}
        </div>

        <div className="flex items-start gap-2.5 rounded-xl border border-border bg-card p-3.5 text-sm">
          <MapPin className="mt-0.5 size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
          <div className="flex min-w-0 flex-1 flex-col gap-1">
            <span className="font-medium text-foreground">{sedeTitulo}</span>
            <span className="text-xs text-muted-foreground wrap-anywhere">
              {orden.sede.direccion}
            </span>
          </div>
        </div>
      </section>

      <Separator />

      {tieneRegistroCampo ? (
        <>
          <RegistroCampoCita orden={orden} />
          <Separator />
        </>
      ) : null}

      <section className="flex flex-col gap-3">
        <h3 className="text-xs font-medium tracking-wide text-muted-foreground uppercase">
          Servicio y asignación
        </h3>

        <dl className="grid grid-cols-1 gap-3 text-sm sm:grid-cols-2">
          <div className="flex flex-col gap-1.5 rounded-xl border border-border bg-card p-3.5 sm:col-span-2">
            <dt className="flex items-center gap-1.5 text-xs text-muted-foreground">
              <Wrench className="size-3.5 shrink-0" aria-hidden="true" />
              <span>Servicio programado</span>
            </dt>
            <dd className="flex flex-wrap items-center justify-between gap-2">
              <span className="font-medium text-foreground">{orden.servicio.nombre}</span>
            </dd>
          </div>

          <div className="flex flex-col gap-1 rounded-xl border border-border bg-card p-3.5">
            <dt className="flex items-center gap-1.5 text-xs text-muted-foreground">
              <User className="size-3.5 shrink-0" aria-hidden="true" />
              <span>Técnico asignado</span>
            </dt>
            <dd className="font-medium text-foreground">
              {orden.tecnico ? (
                orden.tecnico.nombre
              ) : (
                <span className="text-muted-foreground">Sin asignar</span>
              )}
            </dd>
          </div>

          <div className="flex flex-col gap-1 rounded-xl border border-border bg-card p-3.5">
            <dt className="flex items-center gap-1.5 text-xs text-muted-foreground">
              <CalendarClock className="size-3.5 shrink-0" aria-hidden="true" />
              <span>Próxima visita sugerida</span>
            </dt>
            <dd className="font-medium text-foreground">{formatFecha(orden.proximaVisita)}</dd>
          </div>
        </dl>
      </section>

      <Separator />

      {tieneRegistroCampo ? (
        <>
          <RegistroCampoCita orden={orden} />
          <Separator />
        </>
      ) : null}

      <section className="flex flex-col gap-3">
        <h3 className="text-xs font-medium tracking-wide text-muted-foreground uppercase">
          Valor y estado de pago
        </h3>

        <div className="flex flex-col gap-2 rounded-xl border border-border bg-card p-3.5">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <div className="flex items-baseline gap-2">
              {orden.descuentoValor > 0 && orden.valorCotizado !== null ? (
                <span className="text-xs text-muted-foreground line-through tabular-nums">
                  {formatCop(orden.valorCotizado)}
                </span>
              ) : null}
              <span className="text-lg font-semibold text-foreground tabular-nums">
                {formatCop(total)}
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              <BadgeEstadoPagoOrden estado={orden.estadoPago} />
              {orden.metodoPagoAcordado ? (
                <span className="text-xs text-muted-foreground">
                  {etiquetaMetodoPagoOrden(orden.metodoPagoAcordado)}
                </span>
              ) : null}
            </div>
          </div>

          {orden.descuentoValor > 0 ? (
            <p className="text-xs text-success tabular-nums">
              Descuento aplicado: -{formatCop(orden.descuentoValor)}
              {orden.cuponCodigo ? ` (${orden.cuponCodigo})` : ""}
            </p>
          ) : null}

          {orden.estadoPago === "PARCIAL" ? (
            <p className="text-xs text-muted-foreground tabular-nums">
              Abonado: {formatCop(orden.valorPagado)} · Saldo pendiente:{" "}
              {formatCop(orden.saldoPendiente)}
            </p>
          ) : null}

          {orden.notaPago?.trim() ? (
            <div className="mt-1 rounded-lg border border-border/70 bg-surface-subtle/50 p-2.5">
              <p className="text-[11px] font-medium tracking-wide text-muted-foreground uppercase">
                Nota de pago del técnico
              </p>
              <p dir="auto" className="mt-0.5 text-xs leading-relaxed text-foreground wrap-anywhere">
                {orden.notaPago}
              </p>
            </div>
          ) : null}
        </div>
      </section>

      <Separator />

      <section className="flex flex-col gap-2">
        <h3 className="flex items-center gap-1.5 text-xs font-medium tracking-wide text-muted-foreground uppercase">
          <FileText className="size-3.5 shrink-0" aria-hidden="true" />
          <span>Observaciones</span>
        </h3>
        <p className="max-w-[75ch] rounded-xl border border-border bg-card p-3.5 text-sm leading-relaxed text-foreground">
          {orden.observaciones?.trim() ? (
            orden.observaciones
          ) : (
            <span className="text-muted-foreground">Sin observaciones registradas</span>
          )}
        </p>
      </section>
    </div>
  );
}

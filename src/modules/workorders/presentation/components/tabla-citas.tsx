"use client";

import {
  Calendar,
  ChevronRight,
  MapPin,
  User,
  Wrench,
} from "lucide-react";
import { formatCop, formatFechaHora } from "@/shared/presentation/format";
import { Card } from "@/shared/presentation/ui/card";
import { cn } from "@/shared/presentation/ui/utils";
import { BadgeEstadoOrden, BadgeSolicitadaPorCliente } from "./badge-estado-orden";
import { CeldaPagoValor, MapsLink, WhatsAppLink } from "./celdas-cita";
import { useCitas } from "./citas-provider";
import { BadgeEstadoPagoOrden } from "./etiquetas-pago-cita";
import { COLUMNAS_CITAS } from "./tabla-citas-skeleton";

export { TablaCitasSkeleton } from "./tabla-citas-skeleton";

export function TablaCitas() {
  const {
    state: { items, citaSeleccionada },
    actions: { abrirDetalle },
  } = useCitas();

  return (
    <>
      <Card className="hidden overflow-hidden md:flex md:h-full md:min-h-0 md:flex-1 md:flex-col">
        <div className="table-scroll relative min-h-0 flex-1 overflow-auto">
          <table className="w-full border-collapse text-left text-sm">
            <caption className="sr-only">
              Listado de citas y órdenes de servicio
            </caption>
            <thead className="sticky top-0 z-10 border-b border-border bg-[color-mix(in_oklab,var(--surface-subtle)_60%,var(--card))]">
              <tr>
                {COLUMNAS_CITAS.map((col) => (
                  <th
                    key={col.label}
                    scope="col"
                    className={cn(
                      "px-4 py-3 text-xs font-medium whitespace-nowrap text-muted-foreground",
                      col.align,
                    )}
                  >
                    {"srOnly" in col && col.srOnly ? (
                      <span className="sr-only">{col.label}</span>
                    ) : (
                      col.label
                    )}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {items.map((orden) => {
                const seleccionado = citaSeleccionada?.id === orden.id;
                const sedeTitulo = orden.sede.nombre
                  ? `${orden.sede.municipio} · ${orden.sede.nombre}`
                  : orden.sede.municipio;

                return (
                  <tr
                    key={orden.id}
                    onClick={() => abrirDetalle(orden)}
                    aria-selected={seleccionado}
                    className={cn(
                      "cursor-pointer transition-colors duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] hover:bg-muted/40",
                      seleccionado && "bg-accent/50",
                    )}
                  >
                    <td className="px-4 py-3.5 align-top font-mono text-xs font-medium whitespace-nowrap text-foreground">
                      #{orden.numero}
                    </td>
                    <td className="px-4 py-3.5 align-top text-sm whitespace-nowrap text-foreground tabular-nums">
                      {formatFechaHora(orden.fechaProgramada)}
                    </td>
                    <td className="px-4 py-3.5 align-top">
                      <div className="flex flex-col items-start gap-0.5">
                        <span
                          dir="auto"
                          className="font-medium text-foreground"
                        >
                          {orden.cliente.nombre}
                        </span>
                        <WhatsAppLink
                          nombre={orden.cliente.nombre}
                          telefono={orden.cliente.telefono}
                        />
                      </div>
                    </td>
                    <td className="max-w-[320px] px-4 py-3.5 align-top">
                      <div className="flex flex-col items-start gap-0.5">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-medium text-foreground">
                            {sedeTitulo}
                          </span>
                          <MapsLink
                            linkMaps={orden.sede.linkMaps}
                            clienteNombre={orden.cliente.nombre}
                          />
                        </div>
                        <span className="text-xs text-muted-foreground wrap-anywhere">
                          {orden.sede.direccion}
                        </span>
                      </div>
                    </td>
                    <td className="px-4 py-3.5 align-top text-foreground">
                      {orden.servicio.nombre}
                    </td>
                    <td className="px-4 py-3.5 align-top whitespace-nowrap">
                      {orden.tecnico ? (
                        <span className="text-foreground">
                          {orden.tecnico.nombre}
                        </span>
                      ) : (
                        <span className="text-muted-foreground">
                          Sin asignar
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-3.5 align-top whitespace-nowrap">
                      <div className="flex flex-col items-start gap-1">
                        <BadgeEstadoOrden estado={orden.estado} />
                        <BadgeSolicitadaPorCliente orden={orden} />
                      </div>
                    </td>
                    <td className="px-4 py-3.5 align-top text-right whitespace-nowrap">
                      <CeldaPagoValor orden={orden} />
                    </td>
                    <td className="w-10 px-4 py-3.5 align-top text-right">
                      <ChevronRight
                        className="ml-auto size-4 text-muted-foreground"
                        aria-hidden="true"
                      />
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
          const seleccionado = citaSeleccionada?.id === orden.id;
          const sedeTitulo = orden.sede.nombre
            ? `${orden.sede.municipio} · ${orden.sede.nombre}`
            : orden.sede.municipio;
          const total = orden.totalFinal ?? orden.valorCotizado;

          return (
            <Card
              key={orden.id}
              onClick={() => abrirDetalle(orden)}
              className={cn(
                "flex cursor-pointer flex-col gap-3 p-4 transition-colors hover:bg-muted/30",
                seleccionado && "border-primary/40 bg-accent/40",
              )}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono text-xs font-medium text-muted-foreground">
                  #{orden.numero}
                </span>
                <div className="flex flex-wrap items-center justify-end gap-1.5">
                  <BadgeSolicitadaPorCliente orden={orden} />
                  <BadgeEstadoOrden estado={orden.estado} />
                </div>
              </div>

              <div className="flex min-w-0 flex-col items-start gap-1">
                <p
                  dir="auto"
                  className="text-sm font-semibold text-foreground wrap-anywhere"
                >
                  {orden.cliente.nombre}
                </p>
                <WhatsAppLink
                  nombre={orden.cliente.nombre}
                  telefono={orden.cliente.telefono}
                />
              </div>

              <div className="flex flex-col gap-1.5 text-xs text-muted-foreground">
                <div className="flex items-center gap-2">
                  <Calendar className="size-3.5 shrink-0" aria-hidden="true" />
                  <span className="text-foreground tabular-nums">
                    {formatFechaHora(orden.fechaProgramada)}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <Wrench className="size-3.5 shrink-0" aria-hidden="true" />
                  <span className="min-w-0 text-foreground wrap-anywhere">
                    {orden.servicio.nombre}
                  </span>
                </div>
                <div className="flex items-start gap-2">
                  <MapPin
                    className="mt-0.5 size-3.5 shrink-0"
                    aria-hidden="true"
                  />
                  <div className="flex min-w-0 flex-1 flex-col gap-0.5">
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
                      <span className="font-medium text-foreground">
                        {sedeTitulo}
                      </span>
                      <MapsLink
                        linkMaps={orden.sede.linkMaps}
                        clienteNombre={orden.cliente.nombre}
                      />
                    </div>
                    <p className="wrap-anywhere">{orden.sede.direccion}</p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <User className="size-3.5 shrink-0" aria-hidden="true" />
                  <span>
                    {orden.tecnico ? (
                      <span className="text-foreground">
                        {orden.tecnico.nombre}
                      </span>
                    ) : (
                      "Sin asignar"
                    )}
                  </span>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border pt-3">
                <BadgeEstadoPagoOrden estado={orden.estadoPago} />
                <div className="text-right">
                  <p className="text-sm font-semibold text-foreground tabular-nums">
                    {formatCop(total)}
                  </p>
                  {orden.estadoPago === "PARCIAL" ? (
                    <p className="text-[11px] text-muted-foreground tabular-nums">
                      Abono {formatCop(orden.valorPagado)} · Saldo{" "}
                      {formatCop(orden.saldoPendiente)}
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

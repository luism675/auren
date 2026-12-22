"use client";

import { Calendar, ChevronRight, CreditCard, Receipt } from "lucide-react";
import { BadgeEstadoOrden } from "@/modules/workorders/ui";
import { formatCop, formatFechaHora } from "@/shared/presentation/format";
import { Card } from "@/shared/presentation/ui/card";
import { Paginacion } from "@/shared/presentation/ui/paginacion";
import { cn } from "@/shared/presentation/ui/utils";
import { BadgeEstadoCobro, etiquetaMetodoPago } from "./badge-estado-cobro";
import { AccionPagoTabla, MetaFilaCaja, ResumenImporteCaja } from "./celdas-caja";
import { useContabilidad } from "./contabilidad-provider";
import { TablaCajaHead } from "./tabla-caja-skeleton";
import { ActionButton } from "./ui-primitivos-contabilidad";

export { TablaCajaSkeleton } from "./tabla-caja-skeleton";

export function TablaCaja() {
  const {
    state: { itemsPagina, itemsTotal, paginaActual, selectedMovimiento },
    actions: { setPagina, abrirDetalle, abrirPagoDirecto },
    meta: { porPagina },
  } = useContabilidad();

  return (
    <>
      <Card className="hidden overflow-hidden md:flex md:h-full md:min-h-0 md:flex-1 md:flex-col">
        <div className="table-scroll min-h-0 flex-1 overflow-auto">
          <table className="w-full border-collapse text-left text-sm">
            <caption className="sr-only">Movimientos de caja, cartera y facturación</caption>
            <TablaCajaHead />
            <tbody className="divide-y divide-border">
              {itemsPagina.map((m) => {
                const seleccionado = m.id === selectedMovimiento?.id;
                return (
                  <tr
                    key={m.id}
                    onClick={() => abrirDetalle(m.id)}
                    className={cn(
                      "cursor-pointer transition-colors duration-150 ease-[cubic-bezier(0.23,1,0.32,1)]",
                      seleccionado
                        ? "bg-primary/8 hover:bg-primary/12"
                        : "[@media(hover:hover)_and_(pointer:fine)]:hover:bg-surface-subtle/35",
                    )}
                  >
                    <td className="py-3.5 pr-4 pl-5 align-top font-mono text-xs font-medium whitespace-nowrap text-foreground">
                      #{m.ordenNumero}
                    </td>

                    <td className="max-w-[280px] px-4 py-3.5 align-top">
                      <div className="flex min-w-0 flex-col items-start gap-0.5">
                        <button
                          type="button"
                          dir="auto"
                          onClick={(event) => {
                            event.stopPropagation();
                            abrirDetalle(m.id);
                          }}
                          aria-expanded={seleccionado}
                          aria-haspopup="dialog"
                          title={m.clienteNombre}
                          className="max-w-full cursor-pointer truncate rounded text-left font-medium text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                        >
                          {m.clienteNombre}
                        </button>
                        <p dir="auto" className="w-full truncate text-xs text-foreground/85">
                          {m.servicioNombre}
                        </p>
                        <time
                          dateTime={m.fechaServicio ?? undefined}
                          className="text-xs text-muted-foreground tabular-nums"
                        >
                          {formatFechaHora(m.fechaServicio)}
                        </time>
                      </div>
                    </td>

                    <td className="px-4 py-3.5 align-top whitespace-nowrap">
                      <BadgeEstadoOrden estado={m.ordenEstado} />
                    </td>

                    <td className="px-4 py-3.5 align-top whitespace-nowrap">
                      <BadgeEstadoCobro estado={m.estadoCaja} />
                    </td>

                    <td className="max-w-[190px] px-4 py-3.5 align-top">
                      <p
                        className={cn(
                          "text-sm whitespace-nowrap",
                          m.esPagoMixto || m.metodo
                            ? "font-medium text-foreground"
                            : "text-muted-foreground",
                        )}
                      >
                        {m.esPagoMixto ? "Pago mixto" : etiquetaMetodoPago(m.metodo)}
                      </p>
                      {m.esPagoMixto ? (
                        <p dir="auto" className="truncate text-xs text-muted-foreground">
                          {[...new Set(m.abonos.map((a) => etiquetaMetodoPago(a.metodo)))].join(" + ")}
                        </p>
                      ) : m.referencia ? (
                        <p dir="auto" className="truncate text-xs text-muted-foreground">
                          {m.referencia}
                        </p>
                      ) : null}
                    </td>

                    <td className="px-4 py-3.5 align-top whitespace-nowrap">
                      {m.numeroFactura ? (
                        <span dir="auto" className="font-mono text-xs font-medium text-foreground">
                          {m.numeroFactura}
                        </span>
                      ) : (
                        <span className="text-xs text-muted-foreground">Sin factura</span>
                      )}
                    </td>

                    <td className="px-4 py-3.5 text-right align-top whitespace-nowrap">
                      <ResumenImporteCaja movimiento={m} />
                    </td>

                    <td className="py-3.5 pr-5 pl-4 text-right align-top whitespace-nowrap">
                      <div className="inline-flex items-center gap-2">
                        <AccionPagoTabla movimiento={m} onRegistrarPago={abrirPagoDirecto} />
                        <ChevronRight
                          className="size-4 shrink-0 text-muted-foreground/70"
                          aria-hidden="true"
                        />
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        <Paginacion
          etiqueta="Paginación de movimientos de caja"
          pagina={paginaActual}
          porPagina={porPagina}
          total={itemsTotal}
          onPaginaChange={setPagina}
        />
      </Card>

      <Card className="divide-y divide-border overflow-hidden md:hidden">
        {itemsPagina.map((m) => {
          const puedePagar =
            m.estadoCaja === "PENDIENTE" || m.estadoCaja === "PARCIAL";

          return (
            <div key={m.id} className="flex flex-col gap-3 px-4 py-3.5">
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono text-xs font-medium text-muted-foreground">
                  #{m.ordenNumero}
                </span>
                <BadgeEstadoCobro estado={m.estadoCaja} />
              </div>

              <button
                type="button"
                onClick={() => abrirDetalle(m.id)}
                aria-haspopup="dialog"
                className="flex w-full cursor-pointer items-start justify-between gap-2 rounded-lg text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <div className="flex min-w-0 flex-1 flex-col gap-0.5">
                  <span dir="auto" className="text-sm font-semibold text-foreground wrap-anywhere">
                    {m.clienteNombre}
                  </span>
                  <span dir="auto" className="text-xs text-foreground/85 wrap-anywhere">
                    {m.servicioNombre}
                  </span>
                </div>
                <ChevronRight
                  className="mt-0.5 size-4 shrink-0 text-muted-foreground/70"
                  aria-hidden="true"
                />
              </button>

              <div className="flex flex-col gap-2 text-xs text-muted-foreground">
                <MetaFilaCaja label="Estado cita">
                  <BadgeEstadoOrden estado={m.ordenEstado} />
                </MetaFilaCaja>
                <MetaFilaCaja
                  label={
                    <>
                      <Calendar className="size-3.5 shrink-0" aria-hidden="true" />
                      <span>Servicio</span>
                    </>
                  }
                >
                  <time dateTime={m.fechaServicio ?? undefined} className="text-foreground tabular-nums">
                    {formatFechaHora(m.fechaServicio)}
                  </time>
                </MetaFilaCaja>
                <MetaFilaCaja
                  label={
                    <>
                      <CreditCard className="size-3.5 shrink-0" aria-hidden="true" />
                      <span>Método</span>
                    </>
                  }
                >
                  <span dir="auto" className="text-foreground wrap-anywhere">
                    {m.esPagoMixto ? "Pago mixto" : etiquetaMetodoPago(m.metodo)}
                    {m.esPagoMixto
                      ? ` (${[...new Set(m.abonos.map((a) => etiquetaMetodoPago(a.metodo)))].join(" + ")})`
                      : m.referencia
                        ? ` (${m.referencia})`
                        : ""}
                  </span>
                </MetaFilaCaja>
                <MetaFilaCaja
                  label={
                    <>
                      <Receipt className="size-3.5 shrink-0" aria-hidden="true" />
                      <span>Factura</span>
                    </>
                  }
                >
                  {m.numeroFactura ? (
                    <span dir="auto" className="font-mono font-medium text-foreground">
                      {m.numeroFactura}
                    </span>
                  ) : (
                    <span>Sin factura</span>
                  )}
                </MetaFilaCaja>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2.5 border-t border-border pt-3">
                <div className="flex flex-col gap-0.5">
                  <span className="text-[11px] text-muted-foreground">Valor</span>
                  <span className="text-sm font-semibold text-foreground tabular-nums">
                    {formatCop(m.valor)}
                  </span>
                  {m.estadoCaja === "PARCIAL" ? (
                    <span className="text-[11px] text-muted-foreground tabular-nums">
                      Abono {formatCop(m.valorPagado)}, saldo {formatCop(m.saldoPendiente)}
                    </span>
                  ) : null}
                </div>

                {puedePagar ? (
                  <ActionButton
                    type="button"
                    variant="primary"
                    size="sm"
                    onClick={() => abrirPagoDirecto(m.id)}
                  >
                    <CreditCard data-icon="inline-start" aria-hidden="true" />
                    <span>{m.estadoCaja === "PARCIAL" ? "Registrar abono" : "Registrar pago"}</span>
                  </ActionButton>
                ) : (
                  <ActionButton
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => abrirDetalle(m.id)}
                  >
                    <span>Ver detalle</span>
                  </ActionButton>
                )}
              </div>
            </div>
          );
        })}

        <Paginacion
          etiqueta="Paginación de movimientos de caja"
          pagina={paginaActual}
          porPagina={porPagina}
          total={itemsTotal}
          onPaginaChange={setPagina}
        />
      </Card>
    </>
  );
}

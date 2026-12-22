"use client";

import Link from "next/link";
import { CalendarClock, ChevronRight, MapPin, Wrench } from "lucide-react";
import { formatFecha } from "@/shared/presentation/format";
import { buttonVariants } from "@/shared/presentation/ui/button";
import { Card } from "@/shared/presentation/ui/card";
import { Paginacion } from "@/shared/presentation/ui/paginacion";
import { cn } from "@/shared/presentation/ui/utils";
import {
  BadgeUrgenciaPorVencer,
  ContactoWhatsAppRetencion,
  MetaFilaMovil,
} from "./celdas-retencion";
import { useRetencion } from "./retencion-provider";

export { TablaPorVencerSkeleton } from "./tablas-retencion-skeleton";

const COLUMNAS_POR_VENCER = [
  { label: "Cliente", align: "text-left" },
  { label: "Sede", align: "text-left" },
  { label: "Último servicio", align: "text-left" },
  { label: "Próxima visita", align: "text-left" },
  { label: "Urgencia", align: "text-left" },
  { label: "Acción", align: "text-right" },
] as const;

function TablaPorVencerHead() {
  return (
    <thead className="sticky top-0 z-10 border-b border-border bg-[color-mix(in_oklab,var(--surface-subtle)_60%,var(--card))]">
      <tr>
        {COLUMNAS_POR_VENCER.map((col) => (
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

export function TablaPorVencer() {
  const {
    state: { porVencerPagina, porVencerTotal, pagina, selectedPorVencer },
    actions: { setPagina, abrirPorVencer },
    meta: { porPagina },
  } = useRetencion();

  return (
    <>
      <Card className="hidden overflow-hidden md:flex md:h-full md:min-h-0 md:flex-1 md:flex-col">
        <div className="table-scroll min-h-0 flex-1 overflow-auto">
          <table className="w-full border-collapse text-left text-sm">
            <caption className="sr-only">
              Clientes próximos a vencer su refuerzo de servicio
            </caption>
            <TablaPorVencerHead />
            <tbody className="divide-y divide-border">
              {porVencerPagina.map((item) => {
                const seleccionado = item.id === selectedPorVencer?.id;
                return (
                  <tr
                    key={item.id}
                    onClick={() => abrirPorVencer(item)}
                    className={cn(
                      "cursor-pointer transition-colors duration-150 ease-[cubic-bezier(0.23,1,0.32,1)]",
                      seleccionado
                        ? "bg-primary/8 hover:bg-primary/12"
                        : "[@media(hover:hover)_and_(pointer:fine)]:hover:bg-surface-subtle/35",
                    )}
                  >
                    <td className="max-w-[240px] py-3.5 pr-4 pl-5 align-top">
                      <div className="flex min-w-0 flex-col items-start gap-1">
                        <button
                          type="button"
                          dir="auto"
                          onClick={(event) => {
                            event.stopPropagation();
                            abrirPorVencer(item);
                          }}
                          aria-expanded={seleccionado}
                          aria-haspopup="dialog"
                          title={item.clienteNombre}
                          className="max-w-full cursor-pointer truncate rounded text-left font-medium text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                        >
                          {item.clienteNombre}
                        </button>
                        <ContactoWhatsAppRetencion
                          nombre={item.clienteNombre}
                          telefono={item.clienteTelefono}
                          aceptaContacto={item.aceptaContacto}
                          conMensajeRefuerzo
                        />
                      </div>
                    </td>

                    <td className="max-w-[230px] px-4 py-3.5 align-top">
                      <p dir="auto" className="truncate text-sm text-foreground">
                        {item.sedeDireccion}
                      </p>
                      <p dir="auto" className="truncate text-xs text-muted-foreground">
                        {item.municipio}
                      </p>
                    </td>

                    <td className="max-w-[250px] px-4 py-3.5 align-top">
                      <p dir="auto" className="truncate text-sm text-foreground">
                        {item.servicioNombre}
                      </p>
                      <p className="mt-0.5 flex items-center gap-2 text-xs text-muted-foreground tabular-nums">
                        <span className="font-mono">#{item.ordenNumero}</span>
                        <time dateTime={item.ultimaVisita}>{formatFecha(item.ultimaVisita)}</time>
                      </p>
                    </td>

                    <td className="px-4 py-3.5 align-top whitespace-nowrap text-foreground tabular-nums">
                      <time dateTime={item.proximaVisita}>{formatFecha(item.proximaVisita)}</time>
                    </td>

                    <td className="px-4 py-3.5 align-top whitespace-nowrap">
                      <BadgeUrgenciaPorVencer diasRestantes={item.diasRestantes} />
                    </td>

                    <td className="py-3.5 pr-5 pl-4 text-right align-top whitespace-nowrap">
                      <div className="inline-flex items-center gap-2">
                        <Link
                          href={`/citas/nueva?refuerzoDe=${encodeURIComponent(item.ordenId)}`}
                          onClick={(event) => event.stopPropagation()}
                          className={buttonVariants({ variant: "outline", size: "sm" })}
                        >
                          Agendar refuerzo
                        </Link>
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
          etiqueta="Paginación de refuerzos por vencer"
          pagina={pagina}
          porPagina={porPagina}
          total={porVencerTotal}
          onPaginaChange={setPagina}
        />
      </Card>

      <Card className="divide-y divide-border overflow-hidden md:hidden">
        {porVencerPagina.map((item) => (
          <div key={item.id} className="flex flex-col gap-3 px-4 py-3.5">
            <div className="flex items-start justify-between gap-2">
              <button
                type="button"
                onClick={() => abrirPorVencer(item)}
                aria-haspopup="dialog"
                className="flex min-w-0 flex-1 cursor-pointer items-start justify-between gap-2 rounded-lg text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <span dir="auto" className="text-sm font-semibold text-foreground wrap-anywhere">
                  {item.clienteNombre}
                </span>
                <ChevronRight
                  className="mt-0.5 size-4 shrink-0 text-muted-foreground/70"
                  aria-hidden="true"
                />
              </button>
              <BadgeUrgenciaPorVencer diasRestantes={item.diasRestantes} />
            </div>

            <ContactoWhatsAppRetencion
              nombre={item.clienteNombre}
              telefono={item.clienteTelefono}
              aceptaContacto={item.aceptaContacto}
              conMensajeRefuerzo
            />

            <div className="flex flex-col gap-2 text-xs">
              <MetaFilaMovil
                label={
                  <>
                    <MapPin className="size-3.5 shrink-0" aria-hidden="true" />
                    <span>Sede</span>
                  </>
                }
              >
                <span dir="auto" className="wrap-anywhere">
                  {item.sedeDireccion}, {item.municipio}
                </span>
              </MetaFilaMovil>
              <MetaFilaMovil
                label={
                  <>
                    <Wrench className="size-3.5 shrink-0" aria-hidden="true" />
                    <span>Último servicio</span>
                  </>
                }
              >
                <span dir="auto" className="wrap-anywhere">
                  {item.servicioNombre} ({formatFecha(item.ultimaVisita)})
                </span>
              </MetaFilaMovil>
              <MetaFilaMovil
                label={
                  <>
                    <CalendarClock className="size-3.5 shrink-0" aria-hidden="true" />
                    <span>Próxima visita</span>
                  </>
                }
              >
                <time dateTime={item.proximaVisita} className="font-medium tabular-nums">
                  {formatFecha(item.proximaVisita)}
                </time>
              </MetaFilaMovil>
            </div>

            <div className="flex justify-end border-t border-border pt-3">
              <Link
                href={`/citas/nueva?refuerzoDe=${encodeURIComponent(item.ordenId)}`}
                className={cn(
                  buttonVariants({ variant: "outline", size: "sm" }),
                  "w-full sm:w-auto",
                )}
              >
                Agendar refuerzo
              </Link>
            </div>
          </div>
        ))}

        <Paginacion
          etiqueta="Paginación de refuerzos por vencer"
          pagina={pagina}
          porPagina={porPagina}
          total={porVencerTotal}
          onPaginaChange={setPagina}
        />
      </Card>
    </>
  );
}

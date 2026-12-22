"use client";

import { Calendar, ChevronRight, Gift, UserCheck } from "lucide-react";
import { formatFecha } from "@/shared/presentation/format";
import { Card } from "@/shared/presentation/ui/card";
import { Paginacion } from "@/shared/presentation/ui/paginacion";
import { cn } from "@/shared/presentation/ui/utils";
import { BadgeEstadoReferido } from "./badge-estado-referido";
import {
  BadgeRecompensaReferido,
  ContactoWhatsAppRetencion,
  MetaFilaMovil,
} from "./celdas-retencion";
import { useRetencion } from "./retencion-provider";
import { ActionButton } from "./ui-primitivos-retencion";

export { TablaReferidosSkeleton } from "./tablas-retencion-skeleton";

const COLUMNAS_REFERIDOS = [
  { label: "Referido", align: "text-left" },
  { label: "Recomendado por", align: "text-left" },
  { label: "Estado", align: "text-left" },
  { label: "Recompensa", align: "text-left" },
  { label: "Fecha", align: "text-left" },
  { label: "Acción", align: "text-right" },
] as const;

function TablaReferidosHead() {
  return (
    <thead className="sticky top-0 z-10 border-b border-border bg-[color-mix(in_oklab,var(--surface-subtle)_60%,var(--card))]">
      <tr>
        {COLUMNAS_REFERIDOS.map((col) => (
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

export function TablaReferidos() {
  const {
    state: { referidosPagina, referidosTotal, pagina, selectedReferido },
    actions: { setPagina, abrirReferido },
    meta: { porPagina },
  } = useRetencion();

  return (
    <>
      <Card className="hidden overflow-hidden md:flex md:h-full md:min-h-0 md:flex-1 md:flex-col">
        <div className="table-scroll min-h-0 flex-1 overflow-auto">
          <table className="w-full border-collapse text-left text-sm">
            <caption className="sr-only">Personas referidas por clientes actuales</caption>
            <TablaReferidosHead />
            <tbody className="divide-y divide-border">
              {referidosPagina.map((r) => {
                const seleccionado = r.id === selectedReferido?.id;
                return (
                  <tr
                    key={r.id}
                    onClick={() => abrirReferido(r)}
                    className={cn(
                      "cursor-pointer transition-colors duration-150 ease-[cubic-bezier(0.23,1,0.32,1)]",
                      seleccionado
                        ? "bg-primary/8 hover:bg-primary/12"
                        : "[@media(hover:hover)_and_(pointer:fine)]:hover:bg-surface-subtle/35",
                    )}
                  >
                    <td className="max-w-[230px] py-3.5 pr-4 pl-5 align-top">
                      <div className="flex min-w-0 flex-col items-start gap-1">
                        <button
                          type="button"
                          dir="auto"
                          onClick={(event) => {
                            event.stopPropagation();
                            abrirReferido(r);
                          }}
                          aria-expanded={seleccionado}
                          aria-haspopup="dialog"
                          title={r.nombre}
                          className="max-w-full cursor-pointer truncate rounded text-left font-medium text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                        >
                          {r.nombre}
                        </button>
                        <ContactoWhatsAppRetencion nombre={r.nombre} telefono={r.telefono} />
                      </div>
                    </td>

                    <td className="max-w-[240px] px-4 py-3.5 align-top">
                      <p dir="auto" className="truncate text-sm text-foreground">
                        {r.referidorNombre}
                      </p>
                      <span className="mt-0.5 inline-block rounded-md bg-surface-subtle px-1.5 py-0.5 font-mono text-[11px] font-medium text-muted-foreground">
                        {r.referidorCodigo}
                      </span>
                    </td>

                    <td className="px-4 py-3.5 align-top whitespace-nowrap">
                      <BadgeEstadoReferido estado={r.estado} />
                    </td>

                    <td className="px-4 py-3.5 align-top whitespace-nowrap">
                      <BadgeRecompensaReferido entregada={r.recompensaEntregada} />
                    </td>

                    <td className="px-4 py-3.5 align-top whitespace-nowrap text-muted-foreground tabular-nums">
                      <time dateTime={r.createdAt}>{formatFecha(r.createdAt)}</time>
                    </td>

                    <td className="py-3.5 pr-5 pl-4 text-right align-top whitespace-nowrap">
                      <div className="inline-flex items-center gap-2">
                        <ActionButton
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={(event) => {
                            event.stopPropagation();
                            abrirReferido(r);
                          }}
                        >
                          Gestionar
                        </ActionButton>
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
          etiqueta="Paginación de referidos"
          pagina={pagina}
          porPagina={porPagina}
          total={referidosTotal}
          onPaginaChange={setPagina}
        />
      </Card>

      <Card className="divide-y divide-border overflow-hidden md:hidden">
        {referidosPagina.map((r) => (
          <div key={r.id} className="flex flex-col gap-3 px-4 py-3.5">
            <div className="flex items-start justify-between gap-2">
              <div className="flex min-w-0 flex-1 flex-col gap-1">
                <button
                  type="button"
                  onClick={() => abrirReferido(r)}
                  aria-haspopup="dialog"
                  className="flex w-full cursor-pointer items-start justify-between gap-2 rounded-lg text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  <span dir="auto" className="text-sm font-semibold text-foreground wrap-anywhere">
                    {r.nombre}
                  </span>
                  <ChevronRight
                    className="mt-0.5 size-4 shrink-0 text-muted-foreground/70"
                    aria-hidden="true"
                  />
                </button>
                <ContactoWhatsAppRetencion nombre={r.nombre} telefono={r.telefono} />
              </div>
              <BadgeEstadoReferido estado={r.estado} />
            </div>

            <div className="flex flex-col gap-2 text-xs">
              <MetaFilaMovil
                label={
                  <>
                    <UserCheck className="size-3.5 shrink-0" aria-hidden="true" />
                    <span>Recomendado por</span>
                  </>
                }
              >
                <span
                  dir="auto"
                  className="inline-flex flex-wrap items-center justify-end gap-1.5 wrap-anywhere"
                >
                  <span>{r.referidorNombre}</span>
                  <span className="rounded bg-surface-subtle px-1.5 py-0.5 font-mono text-[11px] text-muted-foreground">
                    {r.referidorCodigo}
                  </span>
                </span>
              </MetaFilaMovil>
              <MetaFilaMovil
                label={
                  <>
                    <Gift className="size-3.5 shrink-0" aria-hidden="true" />
                    <span>Recompensa</span>
                  </>
                }
              >
                <BadgeRecompensaReferido entregada={r.recompensaEntregada} />
              </MetaFilaMovil>
              <MetaFilaMovil
                label={
                  <>
                    <Calendar className="size-3.5 shrink-0" aria-hidden="true" />
                    <span>Fecha</span>
                  </>
                }
              >
                <time dateTime={r.createdAt} className="tabular-nums">
                  {formatFecha(r.createdAt)}
                </time>
              </MetaFilaMovil>
            </div>

            <div className="flex justify-end border-t border-border pt-3">
              <ActionButton
                type="button"
                variant="outline"
                size="sm"
                onClick={() => abrirReferido(r)}
                className="w-full sm:w-auto"
              >
                Gestionar
              </ActionButton>
            </div>
          </div>
        ))}

        <Paginacion
          etiqueta="Paginación de referidos"
          pagina={pagina}
          porPagina={porPagina}
          total={referidosTotal}
          onPaginaChange={setPagina}
        />
      </Card>
    </>
  );
}

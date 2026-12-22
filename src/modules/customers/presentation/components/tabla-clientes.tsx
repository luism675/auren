"use client";

import { ChevronRight } from "lucide-react";
import { Card } from "@/shared/presentation/ui/card";
import { Paginacion } from "@/shared/presentation/ui/paginacion";
import { cn } from "@/shared/presentation/ui/utils";
import { CLIENTES_POR_PAGINA } from "../lib/clientes-context";
import { getClienteMeta } from "../lib/formato-clientes";
import {
  Ley1581Estado,
  SedeResumenCompacto,
  TipoClienteBadge,
  WhatsAppEnlaceInline,
} from "./celdas-cliente";
import { useClientesContext } from "./clientes-provider";

export function TablaClientes() {
  const { state, actions } = useClientesContext();
  const paginacion = (
    <Paginacion
      pagina={state.pagina}
      porPagina={CLIENTES_POR_PAGINA}
      total={state.totalFiltrados}
      onPaginaChange={actions.setPagina}
      etiqueta="Paginación de clientes"
    />
  );

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <Card className="hidden overflow-hidden md:flex md:h-full md:min-h-0 md:flex-1 md:flex-col">
        <div className="table-scroll min-h-0 flex-1 overflow-auto">
          <table className="w-full border-collapse text-left">
            <thead className="sticky top-0 z-10 border-b border-border bg-[color-mix(in_oklab,var(--surface-subtle)_60%,var(--card))]">
              <tr>
                <th className="px-4 py-3 text-xs font-medium text-muted-foreground">
                  Cliente
                </th>
                <th className="px-4 py-3 text-xs font-medium text-muted-foreground">
                  Tipo
                </th>
                <th className="px-4 py-3 text-xs font-medium text-muted-foreground">
                  Teléfono
                </th>
                <th className="px-4 py-3 text-xs font-medium text-muted-foreground">
                  Sede principal
                </th>
                <th className="px-4 py-3 text-xs font-medium text-muted-foreground">
                  Ley 1581
                </th>
                <th className="w-12 px-4 py-3 text-right text-xs font-medium text-muted-foreground">
                  <span className="sr-only">Detalle</span>
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {state.clientes.map((cliente) => {
                const seleccionado =
                  state.clienteSeleccionado?.id === cliente.id;
                const meta = getClienteMeta(cliente);

                return (
                  <tr
                    key={cliente.id}
                    onClick={() => actions.abrirDetalle(cliente)}
                    className={cn(
                      "cursor-pointer transition-colors hover:bg-muted/40",
                      seleccionado && "bg-accent/50"
                    )}
                  >
                    <td className="max-w-xs px-4 py-3.5 align-top">
                      <div className="flex min-w-0 flex-col gap-0.5">
                        <span
                          dir="auto"
                          title={meta.nombrePrincipal}
                          className="truncate text-sm font-medium text-foreground"
                        >
                          {meta.nombrePrincipal}
                        </span>
                        <span className="text-xs text-muted-foreground tabular-nums">
                          {meta.documento}
                        </span>
                        {meta.contacto ? (
                          <span
                            dir="auto"
                            title={`Contacto: ${meta.contacto}`}
                            className="truncate text-xs text-muted-foreground"
                          >
                            Contacto: {meta.contacto}
                          </span>
                        ) : null}
                      </div>
                    </td>

                    <td className="px-4 py-3.5 align-top whitespace-nowrap">
                      <TipoClienteBadge tipo={cliente.tipo} />
                    </td>

                    <td className="px-4 py-3.5 align-top whitespace-nowrap text-sm">
                      <WhatsAppEnlaceInline
                        telefono={cliente.telefono}
                        nombre={meta.nombrePrincipal}
                      />
                    </td>

                    <td className="max-w-xs px-4 py-3.5 align-top">
                      <SedeResumenCompacto cliente={cliente} />
                    </td>

                    <td className="px-4 py-3.5 align-top whitespace-nowrap">
                      <Ley1581Estado
                        consentimiento={Boolean(cliente.consentimientoEn)}
                      />
                    </td>

                    <td className="px-4 py-3.5 text-right align-middle">
                      <button
                        type="button"
                        onClick={(event) => {
                          event.stopPropagation();
                          actions.abrirDetalle(cliente);
                        }}
                        aria-label={`Ver detalle de ${meta.nombrePrincipal}`}
                        className="inline-flex size-8 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                      >
                        <ChevronRight className="size-4" aria-hidden="true" />
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        {paginacion}
      </Card>

      <Card className="divide-y divide-border overflow-hidden md:hidden">
        {state.clientes.map((cliente) => {
          const meta = getClienteMeta(cliente);

          return (
            <div
              key={cliente.id}
              role="button"
              tabIndex={0}
              onClick={() => actions.abrirDetalle(cliente)}
              onKeyDown={(event) => {
                if (event.key === "Enter" || event.key === " ") {
                  event.preventDefault();
                  actions.abrirDetalle(cliente);
                }
              }}
              className="flex cursor-pointer flex-col gap-2.5 p-4 transition-colors hover:bg-muted/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex min-w-0 flex-col gap-0.5">
                  <span
                    dir="auto"
                    className="wrap-anywhere text-sm font-medium text-foreground"
                  >
                    {meta.nombrePrincipal}
                  </span>
                  <span className="text-xs text-muted-foreground tabular-nums">
                    {meta.documento}
                  </span>
                </div>
                <TipoClienteBadge tipo={cliente.tipo} />
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
                <WhatsAppEnlaceInline
                  telefono={cliente.telefono}
                  nombre={meta.nombrePrincipal}
                />
                <Ley1581Estado consentimiento={Boolean(cliente.consentimientoEn)} />
              </div>

              <SedeResumenCompacto cliente={cliente} />
            </div>
          );
        })}
        {paginacion}
      </Card>
    </div>
  );
}

"use client";

import { useMemo, useState } from "react";
import { ChevronRight, MapPin } from "lucide-react";
import type { ClienteResumenDto } from "../../contracts";
import { Card } from "@/shared/presentation/ui/card";
import { cn } from "@/shared/presentation/ui/utils";
import {
  getClienteMeta,
  Ley1581Estado,
  SedeResumen,
  TipoClienteBadge,
  WhatsAppEnlace,
} from "./celdas-cliente";
import { PanelDetalleCliente } from "./panel-detalle-cliente";
export { TablaClientesSkeleton } from "./tabla-clientes-skeleton";

export interface TablaClientesProps {
  items: ClienteResumenDto[];
}

const COLUMNAS = [
  "Cliente",
  "Documento",
  "Teléfono",
  "Sede principal",
  "Ley 1581",
  "Código referido",
] as const;

export function TablaClientes({ items }: TablaClientesProps) {
  const [selectedClienteId, setSelectedClienteId] = useState<string | null>(null);
  const selectedCliente = useMemo(
    () => items.find((c) => c.id === selectedClienteId) ?? null,
    [items, selectedClienteId],
  );
  const compacto = selectedCliente !== null;

  return (
    <>
      <div className="hidden min-h-0 flex-1 gap-4 md:flex md:h-full">
        <Card
          className={cn(
            "flex flex-col overflow-hidden transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] md:h-full md:min-h-0",
            compacto ? "md:w-[34%] md:shrink-0 lg:w-[32%]" : "w-full flex-1",
          )}
        >
          <div className="table-scroll min-h-0 flex-1 overflow-auto">
            <table className="w-full border-collapse text-left text-sm">
              <thead className="sticky top-0 z-10 border-b border-border bg-[color-mix(in_oklab,var(--surface-subtle)_60%,var(--card))]">
                <tr>
                  {(compacto ? ["Cliente", "Teléfono"] : COLUMNAS).map((col) => (
                    <th
                      key={col}
                      scope="col"
                      className="px-4 py-3 text-xs font-medium whitespace-nowrap text-muted-foreground first:pl-5 last:pr-5"
                    >
                      {col}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {items.map((cliente) => {
                  const meta = getClienteMeta(cliente);
                  const seleccionado = cliente.id === selectedCliente?.id;
                  return (
                    <tr
                      key={cliente.id}
                      onClick={() =>
                        setSelectedClienteId((prev) => (prev === cliente.id ? null : cliente.id))
                      }
                      className={cn(
                        "cursor-pointer transition-colors duration-150 ease-[cubic-bezier(0.23,1,0.32,1)]",
                        seleccionado
                          ? "bg-primary/8 hover:bg-primary/12"
                          : "hover:bg-surface-subtle/40",
                      )}
                    >
                      <td className="py-3.5 pr-4 pl-5 align-middle">
                        <div className="flex flex-col items-start gap-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="font-medium text-foreground">{meta.nombre}</span>
                            <TipoClienteBadge tipo={cliente.tipo} />
                          </div>
                          {!compacto && cliente.tipo === "EMPRESA" && cliente.razonSocial ? (
                            <span className="text-xs text-muted-foreground">
                              {cliente.razonSocial}
                            </span>
                          ) : null}
                        </div>
                      </td>
                      {compacto ? (
                        <td className="px-4 py-3.5 align-middle whitespace-nowrap">
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-xs font-medium text-foreground tabular-nums">
                              {meta.telefonoVisual}
                            </span>
                            <ChevronRight
                              className={cn(
                                "h-4 w-4 shrink-0 text-muted-foreground transition-transform",
                                seleccionado && "text-primary",
                              )}
                              aria-hidden="true"
                            />
                          </div>
                        </td>
                      ) : (
                        <>
                          <td className="px-4 py-3.5 align-middle whitespace-nowrap">
                            {cliente.documento ? (
                              <span className="text-sm text-foreground tabular-nums">
                                {cliente.documento}
                              </span>
                            ) : (
                              <span className="text-xs text-muted-foreground">Sin registro</span>
                            )}
                          </td>
                          <td className="px-4 py-3.5 align-middle whitespace-nowrap">
                            <WhatsAppEnlace
                              href={meta.waHref}
                              telefono={meta.telefonoVisual}
                              nombre={meta.nombre}
                            />
                          </td>
                          <td className="max-w-[360px] px-4 py-3.5 align-middle">
                            <SedeResumen sede={meta.sedePrincipal} extras={meta.sedesAdicionales} />
                          </td>
                          <td className="px-4 py-3.5 align-middle">
                            <Ley1581Estado
                              aceptaContacto={cliente.aceptaContacto}
                              consentimientoEn={cliente.consentimientoEn}
                            />
                          </td>
                          <td className="py-3.5 pr-5 pl-4 align-middle whitespace-nowrap">
                            <span className="inline-flex rounded-lg bg-surface-subtle px-2.5 py-1 font-mono text-xs font-medium text-foreground">
                              {cliente.codigoReferido}
                            </span>
                          </td>
                        </>
                      )}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </Card>

        {selectedCliente ? (
          <PanelDetalleCliente
            cliente={selectedCliente}
            onClose={() => setSelectedClienteId(null)}
          />
        ) : null}
      </div>

      <div className="grid gap-3 md:hidden">
        {items.map((cliente) => {
          const meta = getClienteMeta(cliente);
          return (
            <Card key={cliente.id} className="p-4">
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0 flex-1">
                  <h3 className="text-base leading-snug font-semibold break-words text-foreground">
                    {meta.nombre}
                  </h3>
                  {cliente.tipo === "EMPRESA" && cliente.razonSocial ? (
                    <p className="mt-0.5 truncate text-xs text-muted-foreground">
                      {cliente.razonSocial}
                    </p>
                  ) : null}
                </div>
                <div className="shrink-0">
                  <TipoClienteBadge tipo={cliente.tipo} />
                </div>
              </div>

              <div className="mt-3 space-y-2 text-xs">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-muted-foreground">Documento</span>
                  <span
                    className={cn(
                      "tabular-nums",
                      cliente.documento ? "font-medium text-foreground" : "text-muted-foreground",
                    )}
                  >
                    {cliente.documento ?? "Sin registro"}
                  </span>
                </div>
                <div className="flex items-start gap-2 text-muted-foreground">
                  <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  <div className="min-w-0 flex-1">
                    <SedeResumen sede={meta.sedePrincipal} extras={meta.sedesAdicionales} compact />
                  </div>
                </div>
                <div className="flex items-center justify-between gap-2 pt-0.5">
                  <span className="text-muted-foreground">Ley 1581</span>
                  <Ley1581Estado
                    aceptaContacto={cliente.aceptaContacto}
                    consentimientoEn={cliente.consentimientoEn}
                    mostrarFecha={false}
                  />
                </div>
              </div>

              <div className="mt-3.5 flex flex-wrap items-center justify-between gap-2 border-t border-border pt-3">
                <div className="flex items-center gap-1.5">
                  <span className="text-xs text-muted-foreground">Referido</span>
                  <span className="inline-flex rounded-lg bg-surface-subtle px-2 py-0.5 font-mono text-xs font-medium text-foreground">
                    {cliente.codigoReferido}
                  </span>
                </div>
                <WhatsAppEnlace
                  href={meta.waHref}
                  telefono={meta.telefonoVisual}
                  nombre={meta.nombre}
                  variant="button"
                />
              </div>
            </Card>
          );
        })}
      </div>
    </>
  );
}

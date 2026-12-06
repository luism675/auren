"use client";

import { ChevronRight, User, Wrench } from "lucide-react";
import { formatFechaHora } from "@/shared/presentation/format";
import { Card } from "@/shared/presentation/ui/card";
import { cn } from "@/shared/presentation/ui/utils";
import {
  BotonAtenderValoracion,
  CalificacionValoracion,
  ContactoWhatsAppRetencion,
  MetaFilaMovil,
  SeguimientoValoracion,
} from "./celdas-retencion";
import { PaginacionRetencion } from "./paginacion-retencion";
import { useRetencion } from "./retencion-provider";

export { TablaValoracionesSkeleton } from "./tablas-retencion-skeleton";

const COLUMNAS_VALORACIONES = [
  { label: "# Orden", align: "text-left" },
  { label: "Cliente", align: "text-left" },
  { label: "Servicio y técnico", align: "text-left" },
  { label: "Calificación", align: "text-left" },
  { label: "Comentario", align: "text-left" },
  { label: "Seguimiento", align: "text-left" },
  { label: "Acción", align: "text-right" },
] as const;

function TablaValoracionesHead() {
  return (
    <thead className="sticky top-0 z-10 border-b border-border bg-[color-mix(in_oklab,var(--surface-subtle)_60%,var(--card))]">
      <tr>
        {COLUMNAS_VALORACIONES.map((col) => (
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

export function TablaValoraciones() {
  const {
    state: {
      valoracionesPagina,
      valoracionesTotal,
      paginaActual,
      atendiendoId,
      selectedValoracion,
    },
    actions: { setPagina, abrirValoracion, atenderValoracion },
    meta: { porPagina },
  } = useRetencion();

  return (
    <>
      <Card className="hidden overflow-hidden md:flex md:h-full md:min-h-0 md:flex-1 md:flex-col">
        <div className="table-scroll min-h-0 flex-1 overflow-auto">
          <table className="w-full border-collapse text-left text-sm">
            <caption className="sr-only">Valoraciones recibidas de clientes</caption>
            <TablaValoracionesHead />
            <tbody className="divide-y divide-border">
              {valoracionesPagina.map((v) => {
                const seleccionado = v.id === selectedValoracion?.id;
                return (
                  <tr
                    key={v.id}
                    onClick={() => abrirValoracion(v.id)}
                    className={cn(
                      "cursor-pointer transition-colors duration-150 ease-[cubic-bezier(0.23,1,0.32,1)]",
                      seleccionado
                        ? "bg-primary/8 hover:bg-primary/12"
                        : "[@media(hover:hover)_and_(pointer:fine)]:hover:bg-surface-subtle/35",
                    )}
                  >
                    <td className="py-3.5 pr-4 pl-5 align-top font-mono text-xs font-medium whitespace-nowrap text-foreground">
                      #{v.ordenNumero}
                    </td>

                    <td className="max-w-[200px] px-4 py-3.5 align-top">
                      <div className="flex min-w-0 flex-col items-start gap-1">
                        <button
                          type="button"
                          dir="auto"
                          onClick={(event) => {
                            event.stopPropagation();
                            abrirValoracion(v.id);
                          }}
                          aria-expanded={seleccionado}
                          aria-haspopup="dialog"
                          title={v.clienteNombre}
                          className="max-w-full cursor-pointer truncate rounded text-left font-medium text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                        >
                          {v.clienteNombre}
                        </button>
                        <ContactoWhatsAppRetencion
                          nombre={v.clienteNombre}
                          telefono={v.clienteTelefono}
                        />
                      </div>
                    </td>

                    <td className="max-w-[220px] px-4 py-3.5 align-top">
                      <p dir="auto" className="truncate text-sm text-foreground">
                        {v.servicioNombre}
                      </p>
                      <p dir="auto" className="mt-0.5 truncate text-xs text-muted-foreground">
                        {v.tecnicoNombre ?? "Sin técnico"}
                      </p>
                    </td>

                    <td className="px-4 py-3.5 align-top whitespace-nowrap">
                      <CalificacionValoracion conforme={v.conforme} puntaje={v.puntaje} />
                    </td>

                    <td className="max-w-[260px] px-4 py-3.5 align-top">
                      <p
                        dir="auto"
                        className={cn(
                          "line-clamp-2 text-sm wrap-anywhere",
                          v.comentario ? "text-foreground/90" : "text-muted-foreground",
                        )}
                      >
                        {v.comentario ?? "Sin comentario"}
                      </p>
                      <time
                        dateTime={v.createdAt}
                        className="mt-1 block text-xs text-muted-foreground tabular-nums"
                      >
                        {formatFechaHora(v.createdAt)}
                      </time>
                    </td>

                    <td className="px-4 py-3.5 align-top">
                      <SeguimientoValoracion atendidaEn={v.atendidaEn} />
                    </td>

                    <td className="py-3.5 pr-5 pl-4 text-right align-top whitespace-nowrap">
                      <div className="inline-flex items-center gap-2">
                        <BotonAtenderValoracion
                          valoracion={v}
                          atendiendoId={atendiendoId}
                          onAtender={(item) => {
                            void atenderValoracion(item);
                          }}
                        />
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

        <PaginacionRetencion
          pagina={paginaActual}
          porPagina={porPagina}
          total={valoracionesTotal}
          onPaginaChange={setPagina}
        />
      </Card>

      <Card className="divide-y divide-border overflow-hidden md:hidden">
        {valoracionesPagina.map((v) => (
          <div key={v.id} className="flex flex-col gap-3 px-4 py-3.5">
            <div className="flex items-center justify-between gap-2">
              <span className="font-mono text-xs font-medium text-muted-foreground">
                #{v.ordenNumero}
              </span>
              <SeguimientoValoracion atendidaEn={v.atendidaEn} />
            </div>

            <div className="flex flex-wrap items-start justify-between gap-2">
              <div className="flex min-w-0 flex-1 flex-col gap-1">
                <button
                  type="button"
                  onClick={() => abrirValoracion(v.id)}
                  aria-haspopup="dialog"
                  className="flex w-full cursor-pointer items-start justify-between gap-2 rounded-lg text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  <span dir="auto" className="text-sm font-semibold text-foreground wrap-anywhere">
                    {v.clienteNombre}
                  </span>
                  <ChevronRight
                    className="mt-0.5 size-4 shrink-0 text-muted-foreground/70"
                    aria-hidden="true"
                  />
                </button>
                <ContactoWhatsAppRetencion
                  nombre={v.clienteNombre}
                  telefono={v.clienteTelefono}
                />
              </div>
              <CalificacionValoracion conforme={v.conforme} puntaje={v.puntaje} />
            </div>

            <div className="flex flex-col gap-2 text-xs">
              <MetaFilaMovil
                label={
                  <>
                    <Wrench className="size-3.5 shrink-0" aria-hidden="true" />
                    <span>Servicio</span>
                  </>
                }
              >
                <span dir="auto" className="wrap-anywhere">
                  {v.servicioNombre}
                </span>
              </MetaFilaMovil>
              <MetaFilaMovil
                label={
                  <>
                    <User className="size-3.5 shrink-0" aria-hidden="true" />
                    <span>Técnico</span>
                  </>
                }
              >
                <span dir="auto">{v.tecnicoNombre ?? "Sin técnico"}</span>
              </MetaFilaMovil>
              <p
                dir="auto"
                className={cn(
                  "line-clamp-2 border-t border-border/70 pt-2 text-xs wrap-anywhere",
                  v.comentario ? "text-foreground" : "text-muted-foreground",
                )}
              >
                {v.comentario ?? "Sin comentario"}
              </p>
              <time
                dateTime={v.createdAt}
                className="text-[11px] text-muted-foreground tabular-nums"
              >
                {formatFechaHora(v.createdAt)}
              </time>
            </div>

            {v.atendidaEn === null ? (
              <div className="flex justify-end border-t border-border pt-3">
                <BotonAtenderValoracion
                  valoracion={v}
                  atendiendoId={atendiendoId}
                  onAtender={(item) => {
                    void atenderValoracion(item);
                  }}
                />
              </div>
            ) : null}
          </div>
        ))}

        <PaginacionRetencion
          pagina={paginaActual}
          porPagina={porPagina}
          total={valoracionesTotal}
          onPaginaChange={setPagina}
        />
      </Card>
    </>
  );
}

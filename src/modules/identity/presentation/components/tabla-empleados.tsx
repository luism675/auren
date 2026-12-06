"use client";

import { ChevronRight } from "lucide-react";
import { getNombreCompletoEmpleado } from "../lib/formato-empleado";
import { formatFecha } from "@/shared/presentation/format";
import { Card } from "@/shared/presentation/ui/card";
import { cn } from "@/shared/presentation/ui/utils";
import { BadgeRolUsuario } from "./badge-rol-usuario";
import {
  EstadoEmpleadoBadge,
  IdentidadMovilEmpleado,
  IdentidadTablaEmpleado,
  TelefonoWhatsApp,
} from "./celdas-empleado";
import { useEmpleados } from "./empleados-provider";
import { PaginacionEmpleados } from "./paginacion-empleados";

export { TablaEmpleadosSkeleton } from "./tabla-empleados-skeleton";

const COLUMNAS = ["Empleado", "Rol", "Teléfono", "Estado", "Ingreso"] as const;

export function TablaEmpleados() {
  const {
    state: { itemsFiltrados, itemsPagina, paginaActual, selectedUsuario },
    actions: { setPagina, abrirDetalle },
    meta: { porPagina },
  } = useEmpleados();

  return (
    <>
      <Card className="hidden overflow-hidden md:flex md:h-full md:min-h-0 md:flex-1 md:flex-col">
        <div className="table-scroll min-h-0 flex-1 overflow-auto">
          <table className="w-full border-collapse text-left text-sm">
            <caption className="sr-only">Directorio de empleados y cuentas de acceso</caption>
            <thead className="sticky top-0 z-10 border-b border-border bg-[color-mix(in_oklab,var(--surface-subtle)_60%,var(--card))]">
              <tr>
                {COLUMNAS.map((col) => (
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
              {itemsPagina.map((usuario) => {
                const nombre = getNombreCompletoEmpleado(usuario);
                const seleccionado = usuario.id === selectedUsuario?.id;

                return (
                  <tr
                    key={usuario.id}
                    onClick={() => abrirDetalle(usuario.id)}
                    className={cn(
                      "cursor-pointer transition-colors duration-150 ease-[cubic-bezier(0.23,1,0.32,1)]",
                      seleccionado
                        ? "bg-primary/8 hover:bg-primary/12"
                        : "[@media(hover:hover)_and_(pointer:fine)]:hover:bg-surface-subtle/40",
                    )}
                  >
                    <td className="py-3.5 pr-4 pl-5 align-middle">
                      <IdentidadTablaEmpleado
                        usuario={usuario}
                        seleccionado={seleccionado}
                        onAbrirDetalle={() => abrirDetalle(usuario.id)}
                      />
                    </td>
                    <td className="px-4 py-3.5 align-middle whitespace-nowrap">
                      <BadgeRolUsuario rol={usuario.rol} />
                    </td>
                    <td className="px-4 py-3.5 align-middle whitespace-nowrap">
                      <TelefonoWhatsApp telefono={usuario.telefono} nombre={nombre} />
                    </td>
                    <td className="px-4 py-3.5 align-middle whitespace-nowrap">
                      <EstadoEmpleadoBadge activo={usuario.activo} />
                    </td>
                    <td className="py-3.5 pr-5 pl-4 align-middle whitespace-nowrap text-sm text-muted-foreground tabular-nums">
                      <div className="flex items-center justify-between gap-3">
                        <time dateTime={usuario.createdAt}>{formatFecha(usuario.createdAt)}</time>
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

        <PaginacionEmpleados
          pagina={paginaActual}
          porPagina={porPagina}
          total={itemsFiltrados.length}
          onPaginaChange={setPagina}
        />
      </Card>

      <Card className="divide-y divide-border overflow-hidden md:hidden">
        {itemsPagina.map((usuario) => {
          const nombre = getNombreCompletoEmpleado(usuario);
          return (
            <div key={usuario.id} className="flex flex-col gap-2.5 px-4 py-3.5">
              <button
                type="button"
                onClick={() => abrirDetalle(usuario.id)}
                aria-haspopup="dialog"
                className="flex w-full cursor-pointer items-start justify-between gap-2.5 rounded-lg text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <IdentidadMovilEmpleado usuario={usuario} />
                <ChevronRight
                  className="mt-1 size-4 shrink-0 text-muted-foreground/70"
                  aria-hidden="true"
                />
              </button>

              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-1.5">
                  <BadgeRolUsuario rol={usuario.rol} />
                  <EstadoEmpleadoBadge activo={usuario.activo} />
                </div>
                <time
                  dateTime={usuario.createdAt}
                  className="text-xs text-muted-foreground tabular-nums"
                >
                  {formatFecha(usuario.createdAt)}
                </time>
              </div>

              {usuario.telefono ? (
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="text-muted-foreground">Teléfono</span>
                  <TelefonoWhatsApp telefono={usuario.telefono} nombre={nombre} size="compact" />
                </div>
              ) : null}
            </div>
          );
        })}

        <PaginacionEmpleados
          pagina={paginaActual}
          porPagina={porPagina}
          total={itemsFiltrados.length}
          onPaginaChange={setPagina}
        />
      </Card>
    </>
  );
}

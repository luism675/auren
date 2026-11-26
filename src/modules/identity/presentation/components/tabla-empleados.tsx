"use client";

import { useEffect, useMemo, useState } from "react";
import { ChevronRight } from "lucide-react";
import type { UsuarioDto } from "../../contracts";
import { formatFecha } from "@/shared/presentation/format";
import { Card } from "@/shared/presentation/ui/card";
import { cn } from "@/shared/presentation/ui/utils";
import { BadgeRolUsuario } from "./badge-rol-usuario";
import {
  AvatarEmpleado,
  BotonesAccionMovil,
  EstadoEmpleadoBadge,
  getNombreCompletoEmpleado,
  TelefonoWhatsApp,
} from "./celdas-empleado";
import { PanelDetalleEmpleado } from "./panel-detalle-empleado";

export { TablaEmpleadosSkeleton } from "./tabla-empleados-skeleton";

export interface TablaEmpleadosProps {
  items: UsuarioDto[];
  hayModalAbierto?: boolean;
  onToggleActivo: (u: UsuarioDto) => void;
  onEliminar: (u: UsuarioDto) => void;
}

const COLUMNAS_COMPLETAS = ["Empleado", "Rol", "Teléfono", "Estado", "Ingreso"] as const;

function TableHeaderEmpleados({ compacto }: { compacto: boolean }) {
  return (
    <thead className="sticky top-0 z-10 border-b border-border bg-[color-mix(in_oklab,var(--surface-subtle)_60%,var(--card))]">
      <tr>
        {compacto ? (
          <>
            <th scope="col" className="w-full py-3 pr-2 pl-4 text-xs font-medium text-muted-foreground">
              Empleado
            </th>
            <th
              scope="col"
              className="py-3 pr-4 pl-2 text-right text-xs font-medium whitespace-nowrap text-muted-foreground"
            >
              Estado
            </th>
          </>
        ) : (
          COLUMNAS_COMPLETAS.map((col) => (
            <th
              key={col}
              scope="col"
              className="px-4 py-3 text-xs font-medium whitespace-nowrap text-muted-foreground first:pl-5 last:pr-5"
            >
              {col}
            </th>
          ))
        )}
      </tr>
    </thead>
  );
}

export function TablaEmpleados({
  items,
  hayModalAbierto = false,
  onToggleActivo,
  onEliminar,
}: TablaEmpleadosProps) {
  const [seleccion, setSeleccion] = useState<{ id: string; iniciarEnEdicion: boolean } | null>(
    null,
  );
  const [panelEditando, setPanelEditando] = useState(false);

  const selectedUsuario = useMemo(
    () => (seleccion ? items.find((u) => u.id === seleccion.id) ?? null : null),
    [items, seleccion],
  );
  const compacto = selectedUsuario !== null;

  function toggleUsuario(id: string) {
    setPanelEditando(false);
    setSeleccion((prev) => (prev?.id === id ? null : { id, iniciarEnEdicion: false }));
  }

  function abrirEdicionMovil(id: string) {
    setPanelEditando(true);
    setSeleccion({ id, iniciarEnEdicion: true });
  }

  function cerrarPanel() {
    setPanelEditando(false);
    setSeleccion(null);
  }

  useEffect(() => {
    if (!selectedUsuario || hayModalAbierto || panelEditando) return;
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") cerrarPanel();
    }
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [selectedUsuario, hayModalAbierto, panelEditando]);

  return (
    <div className="flex min-h-0 flex-1 flex-col gap-4 md:h-full md:flex-row">
      <Card
        className={cn(
          "hidden flex-col overflow-hidden transition-[width] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none md:flex md:h-full md:min-h-0",
          compacto ? "md:w-[34%] md:shrink-0 lg:w-[32%]" : "w-full flex-1",
        )}
      >
        <div className="table-scroll min-h-0 flex-1 overflow-auto">
          <table className="w-full border-collapse text-left text-sm">
            <TableHeaderEmpleados compacto={compacto} />
            <tbody className="divide-y divide-border">
              {items.map((usuario) => {
                const nombre = getNombreCompletoEmpleado(usuario);
                const seleccionado = usuario.id === selectedUsuario?.id;
                return (
                  <tr
                    key={usuario.id}
                    onClick={() => toggleUsuario(usuario.id)}
                    className={cn(
                      "cursor-pointer transition-colors duration-150 ease-[cubic-bezier(0.23,1,0.32,1)]",
                      seleccionado
                        ? "bg-primary/8 hover:bg-primary/12"
                        : "[@media(hover:hover)_and_(pointer:fine)]:hover:bg-surface-subtle/40",
                    )}
                  >
                    {compacto ? (
                      <>
                        <td className="w-full max-w-0 py-3 pr-2 pl-4 align-middle">
                          <AvatarEmpleado
                            usuario={usuario}
                            seleccionado={seleccionado}
                            onToggle={() => toggleUsuario(usuario.id)}
                          />
                        </td>
                        <td className="py-3 pr-4 pl-2 align-middle whitespace-nowrap">
                          <div className="flex items-center justify-end gap-1.5">
                            <EstadoEmpleadoBadge activo={usuario.activo} />
                            <ChevronRight
                              className={cn(
                                "size-4 shrink-0 text-muted-foreground transition-[transform,color] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)]",
                                seleccionado && "text-primary",
                              )}
                              aria-hidden="true"
                            />
                          </div>
                        </td>
                      </>
                    ) : (
                      <>
                        <td className="py-3.5 pr-4 pl-5 align-middle">
                          <AvatarEmpleado
                            usuario={usuario}
                            seleccionado={seleccionado}
                            onToggle={() => toggleUsuario(usuario.id)}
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
                          {formatFecha(usuario.createdAt)}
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

      {!selectedUsuario ? (
        <div className="table-scroll grid gap-3 overflow-y-auto md:hidden">
          {items.map((usuario) => {
            const nombre = getNombreCompletoEmpleado(usuario);
            return (
              <Card key={usuario.id} className="p-4">
                <div
                  onClick={() => toggleUsuario(usuario.id)}
                  className="flex cursor-pointer items-start justify-between gap-2.5"
                >
                  <AvatarEmpleado usuario={usuario} mobile />
                  <div className="shrink-0">
                    <BadgeRolUsuario rol={usuario.rol} />
                  </div>
                </div>
                <div className="mt-3 flex flex-col gap-2 text-xs">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-muted-foreground">Estado</span>
                    <EstadoEmpleadoBadge activo={usuario.activo} />
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-muted-foreground">Teléfono</span>
                    <TelefonoWhatsApp telefono={usuario.telefono} nombre={nombre} compact />
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-muted-foreground">Ingreso</span>
                    <span className="text-foreground tabular-nums">
                      {formatFecha(usuario.createdAt)}
                    </span>
                  </div>
                </div>
                <div className="mt-3.5 border-t border-border pt-3">
                  <BotonesAccionMovil
                    usuario={usuario}
                    onEditar={(u) => abrirEdicionMovil(u.id)}
                    onToggleActivo={onToggleActivo}
                    onEliminar={onEliminar}
                  />
                </div>
              </Card>
            );
          })}
        </div>
      ) : null}

      {selectedUsuario ? (
        <PanelDetalleEmpleado
          usuario={selectedUsuario}
          iniciarEnEdicion={seleccion?.iniciarEnEdicion ?? false}
          onEditandoChange={setPanelEditando}
          onToggleActivo={onToggleActivo}
          onEliminar={onEliminar}
          onClose={cerrarPanel}
        />
      ) : null}
    </div>
  );
}

"use client";

import { MessageCircle, Pencil, Trash2, UserCheck, UserX } from "lucide-react";
import type { UsuarioDto } from "../../contracts";
import { formatFecha, whatsappUrl } from "@/shared/presentation/format";
import {
  AvatarSvgPreview,
  parsearAvatarConfig,
} from "@/shared/presentation/layout/avatar-perfil-selector";
import { Badge } from "@/shared/presentation/ui/badge";
import { Button } from "@/shared/presentation/ui/button";
import { Card } from "@/shared/presentation/ui/card";
import { Skeleton } from "@/shared/presentation/ui/skeleton";
import { cn } from "@/shared/presentation/ui/utils";
import { BadgeRolUsuario } from "./badge-rol-usuario";

export interface TablaEmpleadosProps {
  items: UsuarioDto[];
  onEditar: (u: UsuarioDto) => void;
  onToggleActivo: (u: UsuarioDto) => void;
  onEliminar: (u: UsuarioDto) => void;
}

const COLUMNAS = ["Empleado", "Rol", "Teléfono", "Estado", "Ingreso", "Acciones"] as const;

function getNombreCompleto(u: UsuarioDto): string {
  return `${u.nombre} ${u.apellido}`.trim() || u.email;
}

function formatTelefonoVisual(telefono: string): string {
  const digits = telefono.replace(/\D/g, "");
  return digits.length === 10 ? `${digits.slice(0, 3)} ${digits.slice(3, 6)} ${digits.slice(6)}` : telefono;
}

function TableHeaderEmpleados() {
  return (
    <thead className="sticky top-0 z-10 border-b border-border bg-[color-mix(in_oklab,var(--surface-subtle)_60%,var(--card))]">
      <tr>
        {COLUMNAS.map((col, idx) => (
          <th
            key={col}
            scope="col"
            className={cn(
              "px-4 py-3 text-xs font-medium whitespace-nowrap text-muted-foreground first:pl-5 last:pr-5",
              idx === COLUMNAS.length - 1 ? "text-right" : "",
            )}
          >
            {col}
          </th>
        ))}
      </tr>
    </thead>
  );
}

function AvatarEmpleado({ usuario, mobile = false }: { usuario: UsuarioDto; mobile?: boolean }) {
  const nombre = getNombreCompleto(usuario);
  const pref = parsearAvatarConfig(usuario.avatar);
  return (
    <div className={cn("flex items-center gap-3", mobile ? "min-w-0 flex-1" : "max-w-[280px]")}>
      <AvatarSvgPreview
        styleId={pref.styleId}
        seed={`${usuario.email}-${pref.variacion}`}
        size={36}
        className={cn("h-9 w-9 shrink-0", !usuario.activo && "opacity-60")}
      />
      <div className="min-w-0 flex-1">
        {mobile ? (
          <h3 className="truncate text-sm font-semibold text-foreground">{nombre}</h3>
        ) : (
          <p className="truncate font-medium text-foreground">{nombre}</p>
        )}
        <p className="truncate text-xs text-muted-foreground">{usuario.email}</p>
      </div>
    </div>
  );
}

function TelefonoWhatsApp({ telefono, nombre, compact = false }: {
  telefono: string | null; nombre: string; compact?: boolean;
}) {
  if (!telefono) return <span className="text-xs text-muted-foreground">Sin teléfono</span>;
  const href = whatsappUrl(telefono);
  const visual = formatTelefonoVisual(telefono);
  if (href === "#") return <span className="text-sm text-muted-foreground tabular-nums">{visual}</span>;
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={`Escribir por WhatsApp a ${nombre}`}
      className={cn(
        "inline-flex items-center gap-1.5 rounded-lg font-medium text-foreground tabular-nums",
        "transition-[background-color,color] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)]",
        "hover:bg-surface-subtle hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
        compact ? "px-1.5 py-0.5 text-xs" : "-mx-2 px-2 py-1 text-sm",
      )}
    >
      <MessageCircle className="h-3.5 w-3.5 shrink-0 text-success" aria-hidden="true" />
      <span>{visual}</span>
    </a>
  );
}

function EstadoEmpleadoBadge({ activo }: { activo: boolean }) {
  return (
    <Badge variant={activo ? "success" : "neutral"} dot>
      {activo ? "Activo" : "Inactivo"}
    </Badge>
  );
}

function BotonesAccion({ usuario, onEditar, onToggleActivo, onEliminar, mobile = false }: {
  usuario: UsuarioDto;
  onEditar: (u: UsuarioDto) => void;
  onToggleActivo: (u: UsuarioDto) => void;
  onEliminar: (u: UsuarioDto) => void;
  mobile?: boolean;
}) {
  const nombre = getNombreCompleto(usuario);
  const ToggleIcon = usuario.activo ? UserX : UserCheck;
  return (
    <div className={cn("flex items-center gap-2", mobile ? "w-full justify-end" : "justify-end")}>
      <Button variant="outline" size="sm" onClick={() => onEditar(usuario)} aria-label={`Editar a ${nombre}`} className={mobile ? "flex-1" : undefined}>
        <Pencil className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
        <span>Editar</span>
      </Button>
      <Button
        variant="ghost"
        size="sm"
        onClick={() => onToggleActivo(usuario)}
        aria-label={`${usuario.activo ? "Desactivar" : "Activar"} a ${nombre}`}
        className={cn(
          mobile ? "flex-1" : undefined,
          usuario.activo ? "text-destructive hover:bg-destructive-soft hover:text-destructive" : "text-success hover:bg-success-soft hover:text-success",
        )}
      >
        <ToggleIcon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
        <span>{usuario.activo ? "Desactivar" : "Activar"}</span>
      </Button>
      <Button
        variant="ghost"
        size="sm"
        onClick={() => onEliminar(usuario)}
        aria-label={`Eliminar a ${nombre}`}
        className="text-destructive hover:bg-destructive-soft hover:text-destructive"
      >
        <Trash2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
        <span className={mobile ? undefined : "sr-only"}>Eliminar</span>
      </Button>
    </div>
  );
}

export function TablaEmpleados({ items, onEditar, onToggleActivo, onEliminar }: TablaEmpleadosProps) {
  return (
    <>
      <Card className="hidden overflow-hidden md:flex md:h-full md:min-h-0 md:flex-1 md:flex-col">
        <div className="table-scroll min-h-0 flex-1 overflow-auto">
          <table className="w-full border-collapse text-left text-sm">
            <TableHeaderEmpleados />
            <tbody className="divide-y divide-border">
              {items.map((usuario) => {
                const nombre = getNombreCompleto(usuario);
                return (
                  <tr key={usuario.id} className="transition-[background-color] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] hover:bg-surface-subtle/40">
                    <td className="py-3.5 pr-4 pl-5 align-middle"><AvatarEmpleado usuario={usuario} /></td>
                    <td className="px-4 py-3.5 align-middle whitespace-nowrap"><BadgeRolUsuario rol={usuario.rol} /></td>
                    <td className="px-4 py-3.5 align-middle whitespace-nowrap"><TelefonoWhatsApp telefono={usuario.telefono} nombre={nombre} /></td>
                    <td className="px-4 py-3.5 align-middle whitespace-nowrap"><EstadoEmpleadoBadge activo={usuario.activo} /></td>
                    <td className="px-4 py-3.5 align-middle whitespace-nowrap text-sm text-muted-foreground tabular-nums">{formatFecha(usuario.createdAt)}</td>
                    <td className="py-3.5 pr-5 pl-4 align-middle whitespace-nowrap"><BotonesAccion usuario={usuario} onEditar={onEditar} onToggleActivo={onToggleActivo} onEliminar={onEliminar} /></td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </Card>

      <div className="table-scroll grid gap-3 overflow-y-auto md:hidden">
        {items.map((usuario) => {
          const nombre = getNombreCompleto(usuario);
          return (
            <Card key={usuario.id} className="p-4">
              <div className="flex items-start justify-between gap-2.5">
                <AvatarEmpleado usuario={usuario} mobile />
                <div className="shrink-0"><BadgeRolUsuario rol={usuario.rol} /></div>
              </div>
              <div className="mt-3 space-y-2 text-xs">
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
                  <span className="text-foreground tabular-nums">{formatFecha(usuario.createdAt)}</span>
                </div>
              </div>
              <div className="mt-3.5 border-t border-border pt-3">
                <BotonesAccion usuario={usuario} onEditar={onEditar} onToggleActivo={onToggleActivo} onEliminar={onEliminar} mobile />
              </div>
            </Card>
          );
        })}
      </div>
    </>
  );
}

export function TablaEmpleadosSkeleton() {
  return (
    <>
      <Card className="hidden overflow-hidden md:flex md:h-full md:min-h-0 md:flex-1 md:flex-col" aria-hidden="true">
        <div className="table-scroll min-h-0 flex-1 overflow-auto">
          <table className="w-full border-collapse text-left text-sm">
            <TableHeaderEmpleados />
            <tbody className="divide-y divide-border">
              {[0, 1, 2, 3, 4, 5].map((index) => (
                <tr key={index}>
                  <td className="py-3.5 pr-4 pl-5 align-middle">
                    <div className="flex items-center gap-3">
                      <Skeleton shape="circle" className="h-9 w-9 shrink-0" />
                      <div className="space-y-1.5"><Skeleton shape="rect" className="h-4 w-36" /><Skeleton shape="rect" className="h-3 w-44" /></div>
                    </div>
                  </td>
                  <td className="px-4 py-3.5 align-middle"><Skeleton shape="pill" className="h-5 w-24" /></td>
                  <td className="px-4 py-3.5 align-middle"><Skeleton shape="rect" className="h-4 w-28" /></td>
                  <td className="px-4 py-3.5 align-middle"><Skeleton shape="pill" className="h-5 w-18" /></td>
                  <td className="px-4 py-3.5 align-middle"><Skeleton shape="rect" className="h-4 w-24" /></td>
                  <td className="py-3.5 pr-5 pl-4 align-middle">
                    <div className="flex justify-end gap-2"><Skeleton shape="rect" className="h-9 w-20" /><Skeleton shape="rect" className="h-9 w-24" /></div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      <div className="table-scroll grid gap-3 overflow-y-auto md:hidden" aria-hidden="true">
        {[0, 1, 2].map((index) => (
          <Card key={index} className="space-y-3 p-4">
            <div className="flex items-start justify-between gap-2">
              <div className="flex items-center gap-3">
                <Skeleton shape="circle" className="h-9 w-9 shrink-0" />
                <div className="space-y-1.5"><Skeleton shape="rect" className="h-4 w-32" /><Skeleton shape="rect" className="h-3 w-40" /></div>
              </div>
              <Skeleton shape="pill" className="h-5 w-20" />
            </div>
            <Skeleton shape="rect" className="h-3.5 w-full" />
            <div className="flex gap-2 border-t border-border pt-3"><Skeleton shape="rect" className="h-9 flex-1" /><Skeleton shape="rect" className="h-9 flex-1" /></div>
          </Card>
        ))}
      </div>
    </>
  );
}

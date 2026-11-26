"use client";

import { MessageCircle, Pencil, Trash2, UserCheck, UserX } from "lucide-react";
import type { UsuarioDto } from "../../contracts";
import { whatsappUrl } from "@/shared/presentation/format";
import {
  AvatarSvgPreview,
  parsearAvatarConfig,
} from "@/shared/presentation/layout/avatar-perfil-selector";
import { Badge } from "@/shared/presentation/ui/badge";
import { Button } from "@/shared/presentation/ui/button";
import { cn } from "@/shared/presentation/ui/utils";

export function getNombreCompletoEmpleado(usuario: UsuarioDto): string {
  return `${usuario.nombre} ${usuario.apellido}`.trim() || usuario.email;
}

export function formatTelefonoVisual(telefono: string): string {
  const digits = telefono.replace(/\D/g, "");
  return digits.length === 10
    ? `${digits.slice(0, 3)} ${digits.slice(3, 6)} ${digits.slice(6)}`
    : telefono;
}

export function AvatarEmpleado({
  usuario,
  seleccionado = false,
  onToggle,
  mobile = false,
}: {
  usuario: UsuarioDto;
  seleccionado?: boolean;
  onToggle?: () => void;
  mobile?: boolean;
}) {
  const nombre = getNombreCompletoEmpleado(usuario);
  const pref = parsearAvatarConfig(usuario.avatar);
  return (
    <div className={cn("flex min-w-0 items-center gap-3", mobile ? "flex-1" : "max-w-[280px]")}>
      <AvatarSvgPreview
        styleId={pref.styleId}
        seed={`${usuario.email}-${pref.variacion}`}
        size={36}
        className={cn("size-9 shrink-0", !usuario.activo && "opacity-60")}
      />
      <div className="min-w-0 flex-1">
        {mobile ? (
          <h3 className="truncate text-sm font-semibold text-foreground">{nombre}</h3>
        ) : onToggle ? (
          <button
            type="button"
            onClick={(event) => {
              event.stopPropagation();
              onToggle();
            }}
            aria-expanded={seleccionado}
            aria-label={`${seleccionado ? "Cerrar" : "Ver"} detalle de ${nombre}`}
            className="max-w-full cursor-pointer truncate rounded text-left font-medium text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            {nombre}
          </button>
        ) : (
          <p className="truncate font-medium text-foreground">{nombre}</p>
        )}
        <p className="truncate text-xs text-muted-foreground">{usuario.email}</p>
      </div>
    </div>
  );
}

export function TelefonoWhatsApp({
  telefono,
  nombre,
  compact = false,
}: {
  telefono: string | null;
  nombre: string;
  compact?: boolean;
}) {
  if (!telefono) return <span className="text-xs text-muted-foreground">Sin teléfono</span>;
  const href = whatsappUrl(telefono);
  const visual = formatTelefonoVisual(telefono);
  if (href === "#") {
    return <span className="text-sm text-muted-foreground tabular-nums">{visual}</span>;
  }
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      onClick={(event) => event.stopPropagation()}
      aria-label={`Escribir por WhatsApp a ${nombre}`}
      className={cn(
        "inline-flex items-center gap-1.5 rounded-lg font-medium text-foreground tabular-nums",
        "transition-[background-color,color] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)]",
        "[@media(hover:hover)_and_(pointer:fine)]:hover:bg-surface-subtle [@media(hover:hover)_and_(pointer:fine)]:hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
        compact ? "px-1.5 py-0.5 text-xs" : "-mx-2 px-2 py-1 text-sm",
      )}
    >
      <MessageCircle className="size-3.5 shrink-0 text-success" aria-hidden="true" />
      <span>{visual}</span>
    </a>
  );
}

export function EstadoEmpleadoBadge({ activo }: { activo: boolean }) {
  return (
    <Badge variant={activo ? "success" : "neutral"} dot>
      {activo ? "Activo" : "Inactivo"}
    </Badge>
  );
}

export function BotonesAccionMovil({
  usuario,
  onEditar,
  onToggleActivo,
  onEliminar,
}: {
  usuario: UsuarioDto;
  onEditar: (u: UsuarioDto) => void;
  onToggleActivo: (u: UsuarioDto) => void;
  onEliminar: (u: UsuarioDto) => void;
}) {
  const nombre = getNombreCompletoEmpleado(usuario);
  const ToggleIcon = usuario.activo ? UserX : UserCheck;
  return (
    <div className="flex w-full items-center justify-end gap-2">
      <Button
        variant="outline"
        size="sm"
        onClick={() => onEditar(usuario)}
        aria-label={`Editar a ${nombre}`}
        className="flex-1"
      >
        <Pencil className="size-3.5 shrink-0" aria-hidden="true" />
        <span>Editar</span>
      </Button>
      <Button
        variant="ghost"
        size="sm"
        onClick={() => onToggleActivo(usuario)}
        aria-label={`${usuario.activo ? "Desactivar" : "Activar"} a ${nombre}`}
        className={cn(
          "flex-1",
          usuario.activo
            ? "text-destructive [@media(hover:hover)_and_(pointer:fine)]:hover:bg-destructive-soft [@media(hover:hover)_and_(pointer:fine)]:hover:text-destructive"
            : "text-success [@media(hover:hover)_and_(pointer:fine)]:hover:bg-success-soft [@media(hover:hover)_and_(pointer:fine)]:hover:text-success",
        )}
      >
        <ToggleIcon className="size-3.5 shrink-0" aria-hidden="true" />
        <span>{usuario.activo ? "Desactivar" : "Activar"}</span>
      </Button>
      <Button
        variant="ghost"
        size="sm"
        onClick={() => onEliminar(usuario)}
        aria-label={`Eliminar a ${nombre}`}
        className="text-destructive [@media(hover:hover)_and_(pointer:fine)]:hover:bg-destructive-soft [@media(hover:hover)_and_(pointer:fine)]:hover:text-destructive"
      >
        <Trash2 className="size-3.5 shrink-0" aria-hidden="true" />
        <span>Eliminar</span>
      </Button>
    </div>
  );
}

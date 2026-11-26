"use client";

import { useState } from "react";
import {
  ArrowLeft,
  Calendar,
  KeyRound,
  Mail,
  MessageCircle,
  Pencil,
  Phone,
  Trash2,
  UserCheck,
  UserX,
  X,
} from "lucide-react";
import type { UsuarioDto } from "../../contracts";
import { formatFecha, whatsappUrl } from "@/shared/presentation/format";
import {
  AVATAR_STYLES,
  AvatarSvgPreview,
  parsearAvatarConfig,
} from "@/shared/presentation/layout/avatar-perfil-selector";
import { Badge } from "@/shared/presentation/ui/badge";
import { Button } from "@/shared/presentation/ui/button";
import { Card } from "@/shared/presentation/ui/card";
import { cn } from "@/shared/presentation/ui/utils";
import { AlcanceRolEmpleado, BotonCopiarCorreo } from "./alcance-rol-empleado";
import { BadgeRolUsuario } from "./badge-rol-usuario";
import { formatTelefonoVisual, getNombreCompletoEmpleado } from "./celdas-empleado";
import { FormularioEditarEmpleado } from "./formulario-editar-empleado";

interface PanelDetalleEmpleadoProps {
  usuario: UsuarioDto;
  iniciarEnEdicion?: boolean;
  onEditandoChange?: (editando: boolean) => void;
  onToggleActivo: (u: UsuarioDto) => void;
  onEliminar: (u: UsuarioDto) => void;
  onClose: () => void;
}

function ContenidoDetalleEmpleado({
  usuario,
  iniciarEnEdicion = false,
  onEditandoChange,
  onToggleActivo,
  onEliminar,
  onClose,
}: PanelDetalleEmpleadoProps) {
  const [editando, setEditando] = useState(iniciarEnEdicion);
  const nombreCompleto = getNombreCompletoEmpleado(usuario);
  const pref = parsearAvatarConfig(usuario.avatar);
  const estiloAvatar = AVATAR_STYLES.find((s) => s.id === pref.styleId) ?? AVATAR_STYLES[0]!;
  const waHref = usuario.telefono ? whatsappUrl(usuario.telefono) : "#";
  const telefonoVisual = usuario.telefono ? formatTelefonoVisual(usuario.telefono) : null;
  const ToggleIcon = usuario.activo ? UserX : UserCheck;

  function cambiarModoEdicion(next: boolean) {
    setEditando(next);
    onEditandoChange?.(next);
  }

  return (
    <>
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-border bg-[color-mix(in_oklab,var(--surface-subtle)_50%,var(--card))] px-5 py-4">
        <div className="flex min-w-0 flex-1 items-center gap-3">
          <Button
            type="button"
            variant="ghost"
            size="icon"
            aria-label="Volver al listado de empleados"
            onClick={onClose}
            className="shrink-0 md:hidden"
          >
            <ArrowLeft className="size-4" aria-hidden="true" />
          </Button>
          <AvatarSvgPreview
            styleId={pref.styleId}
            seed={`${usuario.email}-${pref.variacion}`}
            size={48}
            className={cn(
              "size-12 shrink-0 ring-2 ring-card shadow-xs",
              !usuario.activo && "opacity-60",
            )}
          />
          <div className="flex min-w-0 flex-1 flex-col gap-1">
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="min-w-0 text-base leading-snug font-semibold text-foreground wrap-anywhere">
                {nombreCompleto}
              </h3>
              <BadgeRolUsuario rol={usuario.rol} />
              <Badge variant={usuario.activo ? "success" : "neutral"} dot>
                {usuario.activo ? "Activo" : "Inactivo"}
              </Badge>
              {editando ? (
                <Badge variant="info">Editando</Badge>
              ) : null}
            </div>
            <p className="truncate text-xs text-muted-foreground">{usuario.email}</p>
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-1.5">
          {!editando ? (
            <>
              <Button
                type="button"
                variant="primary"
                size="sm"
                onClick={() => cambiarModoEdicion(true)}
              >
                <Pencil className="size-3.5 shrink-0" aria-hidden="true" />
                <span>Editar</span>
              </Button>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                aria-label={
                  usuario.activo
                    ? `Desactivar a ${nombreCompleto}`
                    : `Activar a ${nombreCompleto}`
                }
                title={usuario.activo ? "Desactivar empleado" : "Activar empleado"}
                onClick={() => onToggleActivo(usuario)}
                className={cn(
                  usuario.activo
                    ? "text-muted-foreground [@media(hover:hover)_and_(pointer:fine)]:hover:bg-destructive-soft/40 [@media(hover:hover)_and_(pointer:fine)]:hover:text-destructive"
                    : "text-success [@media(hover:hover)_and_(pointer:fine)]:hover:bg-success-soft/50 [@media(hover:hover)_and_(pointer:fine)]:hover:text-success",
                )}
              >
                <ToggleIcon className="size-4" aria-hidden="true" />
              </Button>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                aria-label={`Eliminar a ${nombreCompleto}`}
                title="Eliminar empleado"
                onClick={() => onEliminar(usuario)}
                className="text-muted-foreground [@media(hover:hover)_and_(pointer:fine)]:hover:bg-destructive-soft/40 [@media(hover:hover)_and_(pointer:fine)]:hover:text-destructive"
              >
                <Trash2 className="size-4" aria-hidden="true" />
              </Button>
            </>
          ) : null}
          <Button
            type="button"
            variant="ghost"
            size="icon"
            aria-label="Cerrar detalle de empleado"
            onClick={onClose}
            className="hidden md:inline-flex"
          >
            <X className="size-4" aria-hidden="true" />
          </Button>
        </div>
      </div>

      {editando ? (
        <FormularioEditarEmpleado
          usuario={usuario}
          onCancelar={() => cambiarModoEdicion(false)}
          onGuardado={() => cambiarModoEdicion(false)}
        />
      ) : (
        <>
          <dl className="grid grid-cols-1 gap-2.5 border-b border-border px-5 py-3 sm:grid-cols-2 xl:grid-cols-3">
            <div className="flex min-w-0 flex-col gap-1 rounded-xl border border-border bg-surface-subtle/40 px-3 py-2">
              <dt className="flex items-center gap-1.5 text-[11px] font-medium text-muted-foreground">
                <Phone className="size-3 shrink-0" aria-hidden="true" />
                <span>Teléfono / WhatsApp</span>
              </dt>
              <dd className="min-w-0">
                {telefonoVisual ? (
                  waHref !== "#" ? (
                    <a
                      href={waHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 text-sm font-semibold text-foreground tabular-nums transition-colors hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    >
                      <MessageCircle className="size-3.5 shrink-0 text-success" aria-hidden="true" />
                      <span>{telefonoVisual}</span>
                    </a>
                  ) : (
                    <span className="text-sm font-semibold text-foreground tabular-nums">
                      {telefonoVisual}
                    </span>
                  )
                ) : (
                  <span className="text-xs text-muted-foreground">Sin teléfono registrado</span>
                )}
              </dd>
            </div>

            <div className="flex min-w-0 flex-col gap-1 rounded-xl border border-border bg-surface-subtle/40 px-3 py-2">
              <dt className="flex items-center gap-1.5 text-[11px] font-medium text-muted-foreground">
                <Mail className="size-3 shrink-0" aria-hidden="true" />
                <span>Correo de acceso</span>
              </dt>
              <dd className="flex min-w-0 items-center justify-between gap-2">
                <span className="min-w-0 truncate text-xs font-semibold text-foreground">
                  {usuario.email}
                </span>
                <BotonCopiarCorreo key={usuario.id} email={usuario.email} />
              </dd>
            </div>

            <div className="flex min-w-0 flex-col gap-1 rounded-xl border border-border bg-surface-subtle/40 px-3 py-2 sm:col-span-2 xl:col-span-1">
              <dt className="flex items-center gap-1.5 text-[11px] font-medium text-muted-foreground">
                <Calendar className="size-3 shrink-0" aria-hidden="true" />
                <span>Fecha de ingreso</span>
              </dt>
              <dd className="text-sm font-semibold text-foreground tabular-nums">
                {formatFecha(usuario.createdAt)}
              </dd>
            </div>
          </dl>

          <div className="table-scroll flex min-h-0 flex-1 flex-col gap-4 overflow-auto px-5 py-4">
            <AlcanceRolEmpleado rol={usuario.rol} />

            <section className="flex flex-col gap-2.5 rounded-xl border border-border bg-surface-subtle/30 p-4">
              <div className="flex items-center gap-2">
                <KeyRound className="size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
                <h4 className="text-sm font-semibold text-foreground">Cuenta y estado de acceso</h4>
              </div>
              <p className="text-xs leading-relaxed text-muted-foreground">
                {usuario.activo
                  ? "La cuenta está habilitada para iniciar sesión y participar en la operación asignada según su rol."
                  : "La cuenta se encuentra inactiva: sus sesiones quedan revocadas y no aparece disponible para nuevas asignaciones."}
              </p>
              <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border/80 pt-2.5 text-xs">
                <span className="text-muted-foreground">
                  Avatar: <span className="font-medium text-foreground">{estiloAvatar.label}</span>
                </span>
                <button
                  type="button"
                  onClick={() => onToggleActivo(usuario)}
                  className={cn(
                    "cursor-pointer rounded-lg px-2 py-1 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                    usuario.activo
                      ? "text-destructive [@media(hover:hover)_and_(pointer:fine)]:hover:bg-destructive-soft/50"
                      : "text-success [@media(hover:hover)_and_(pointer:fine)]:hover:bg-success-soft/60",
                  )}
                >
                  {usuario.activo ? "Desactivar acceso" : "Reactivar acceso"}
                </button>
              </div>
            </section>
          </div>
        </>
      )}
    </>
  );
}

export function PanelDetalleEmpleado({
  usuario,
  iniciarEnEdicion = false,
  ...props
}: PanelDetalleEmpleadoProps) {
  return (
    <Card className="flex min-w-0 flex-1 flex-col overflow-hidden animate-in fade-in slide-in-from-right-4 duration-200 motion-reduce:animate-none md:h-full md:min-h-0">
      <ContenidoDetalleEmpleado
        key={`${usuario.id}:${iniciarEnEdicion ? "edit" : "view"}`}
        usuario={usuario}
        iniciarEnEdicion={iniciarEnEdicion}
        {...props}
      />
    </Card>
  );
}

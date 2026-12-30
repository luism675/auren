"use client";

import { useEffect, useState } from "react";
import {
  Calendar,
  Check,
  CheckCircle2,
  CircleDashed,
  Copy,
  ExternalLink,
  Mail,
  Palette,
  Phone,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import type { UsuarioDto } from "../../contracts";
import { formatFecha, whatsappUrl } from "@/shared/presentation/format";
import {
  AVATAR_STYLES,
  AvatarSvgPreview,
  usePreferenciaAvatar,
} from "@/shared/presentation/layout/avatar-perfil-selector";
import { Badge } from "@/shared/presentation/ui/badge";
import { Card, CardContent } from "@/shared/presentation/ui/card";
import { cn } from "@/shared/presentation/ui/utils";
import { BadgeRolUsuario } from "./badge-rol-usuario";
import type { SeccionPerfil } from "./tabs-perfil";

export function TarjetaIdentidadPerfil({
  usuario,
  seccionActiva,
  onCambiarSeccion,
  datosSinGuardar = false,
}: {
  usuario: UsuarioDto;
  seccionActiva: SeccionPerfil;
  onCambiarSeccion: (seccion: SeccionPerfil) => void;
  datosSinGuardar?: boolean;
}) {
  const { pref } = usePreferenciaAvatar(usuario.email, usuario.avatar);
  const [correoCopiado, setCorreoCopiado] = useState(false);

  const estiloActivo =
    AVATAR_STYLES.find((s) => s.id === pref.styleId) ?? AVATAR_STYLES[0]!;
  const nombreCompleto = `${usuario.nombre} ${usuario.apellido}`.trim() || usuario.email;
  const tieneTelefono = Boolean(usuario.telefono?.trim());
  const tieneAvatarGuardado = Boolean(usuario.avatar);
  const cantidadFavoritos =
    (usuario.avatarFavoritos?.iconos.length ?? 0) +
    (usuario.avatarFavoritos?.lotes.length ?? 0);

  useEffect(() => {
    if (!correoCopiado) return;
    const timer = setTimeout(() => setCorreoCopiado(false), 1800);
    return () => clearTimeout(timer);
  }, [correoCopiado]);

  async function copiarCorreo() {
    try {
      await navigator.clipboard.writeText(usuario.email);
      setCorreoCopiado(true);
    } catch {
      // Portapapeles no disponible en este contexto.
    }
  }

  const accesos = [
    {
      seccion: "avatar" as const,
      icon: Palette,
      iconClass: "text-primary",
      texto: tieneAvatarGuardado ? "Avatar personalizado" : "Avatar predeterminado",
      meta: cantidadFavoritos === 1 ? "1 fav" : `${cantidadFavoritos} favs`,
      metaMono: true,
    },
    {
      seccion: "datos" as const,
      icon: tieneTelefono ? CheckCircle2 : CircleDashed,
      iconClass: tieneTelefono ? "text-success" : "text-warning",
      texto: tieneTelefono ? "Contacto completo" : "Falta teléfono",
      meta: "Editar",
      metaMono: false,
    },
    {
      seccion: "seguridad" as const,
      icon: ShieldCheck,
      iconClass: "text-primary",
      texto: "Contraseña y cuenta",
      meta: "Revisar",
      metaMono: false,
    },
  ];

  return (
    <Card className="flex flex-col overflow-hidden 2xl:h-full">
      <div className="relative flex h-16 shrink-0 items-start justify-end border-b border-border/80 bg-surface-subtle/75 p-3.5">
        <Badge variant="success" dot className="border border-success/20 bg-card/90">
          {usuario.activo ? "Cuenta activa" : "Inactiva"}
        </Badge>
      </div>

      <CardContent className="flex flex-1 flex-col gap-4 px-5 pt-0 pb-5">
        <div className="-mt-10 flex items-end justify-between gap-3">
          <div className="relative shrink-0">
            <div
              key={`${pref.styleId}:${pref.variacion}`}
              className="rounded-full transition-[transform,opacity] duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] starting:scale-95 starting:opacity-60 motion-reduce:starting:scale-100 motion-reduce:starting:opacity-100"
            >
              <AvatarSvgPreview
                styleId={pref.styleId}
                seed={`${usuario.email}-${pref.variacion}`}
                size={84}
                className="size-20 ring-4 ring-card shadow-card"
              />
            </div>

            {seccionActiva !== "avatar" ? (
              <button
                type="button"
                onClick={() => onCambiarSeccion("avatar")}
                aria-label="Cambiar avatar"
                title="Cambiar avatar"
                className={cn(
                  "absolute -right-0.5 -bottom-0.5 flex size-7 cursor-pointer items-center justify-center rounded-full border border-border bg-card text-primary shadow-card select-none touch-manipulation",
                  "transition-[transform,background-color,border-color] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)]",
                  "active:scale-[0.94] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                  "[@media(hover:hover)_and_(pointer:fine)]:hover:border-primary/40 [@media(hover:hover)_and_(pointer:fine)]:hover:bg-surface-subtle",
                )}
              >
                <Sparkles className="size-3.5" aria-hidden="true" />
              </button>
            ) : null}
          </div>

          <BadgeRolUsuario rol={usuario.rol} />
        </div>

        <div className="flex min-w-0 flex-col gap-0.5">
          <h2 className="text-lg font-semibold tracking-[-0.015em] text-foreground wrap-anywhere">
            {nombreCompleto}
          </h2>
          <p
            className="truncate font-mono text-xs text-muted-foreground"
            title={`${estiloActivo.label} / ${pref.variacion}`}
          >
            {estiloActivo.label} / {pref.variacion}
          </p>
        </div>

        <dl className="flex flex-col gap-3 border-t border-border pt-3.5 text-sm">
          <div className="flex min-w-0 flex-col gap-1">
            <dt className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
              <Mail className="size-3.5 shrink-0" aria-hidden="true" />
              <span>Correo de acceso</span>
            </dt>
            <dd className="flex min-w-0 items-start justify-between gap-2">
              <span className="min-w-0 text-xs font-medium text-foreground wrap-anywhere sm:text-sm">
                {usuario.email}
              </span>
              <button
                type="button"
                onClick={() => {
                  void copiarCorreo();
                }}
                aria-label={correoCopiado ? "Correo copiado" : "Copiar correo"}
                className={cn(
                  "inline-flex min-h-7 shrink-0 cursor-pointer items-center gap-1 rounded-lg border px-2 py-0.5 text-xs font-medium select-none touch-manipulation",
                  "transition-[transform,background-color,color,border-color] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)]",
                  "active:scale-[0.96] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                  correoCopiado
                    ? "border-success/30 bg-success-soft text-success"
                    : "border-border bg-card text-muted-foreground [@media(hover:hover)_and_(pointer:fine)]:hover:bg-surface-subtle [@media(hover:hover)_and_(pointer:fine)]:hover:text-foreground",
                )}
              >
                {correoCopiado ? (
                  <Check className="size-3 shrink-0" aria-hidden="true" />
                ) : (
                  <Copy className="size-3 shrink-0" aria-hidden="true" />
                )}
                <span>{correoCopiado ? "Copiado" : "Copiar"}</span>
              </button>
              <span className="sr-only" aria-live="polite">
                {correoCopiado ? "Correo electrónico copiado al portapapeles" : ""}
              </span>
            </dd>
          </div>

          <div className="flex min-w-0 flex-col gap-1">
            <dt className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
              <Phone className="size-3.5 shrink-0" aria-hidden="true" />
              <span>Teléfono</span>
            </dt>
            <dd className="flex min-w-0 items-center justify-between gap-2">
              {tieneTelefono ? (
                <>
                  <span className="font-medium text-foreground tabular-nums">
                    {usuario.telefono}
                  </span>
                  <a
                    href={whatsappUrl(usuario.telefono ?? "")}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={cn(
                      "inline-flex min-h-7 shrink-0 items-center gap-1 rounded-lg border border-border bg-card px-2 py-0.5 text-xs font-medium text-primary select-none touch-manipulation",
                      "transition-[transform,background-color,border-color] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)]",
                      "active:scale-[0.96] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                      "[@media(hover:hover)_and_(pointer:fine)]:hover:border-primary/35 [@media(hover:hover)_and_(pointer:fine)]:hover:bg-surface-subtle",
                    )}
                  >
                    <span>WhatsApp</span>
                    <ExternalLink className="size-3 shrink-0" aria-hidden="true" />
                  </a>
                </>
              ) : (
                <div className="flex w-full items-center justify-between gap-2">
                  <span className="text-xs text-muted-foreground">Sin registrar</span>
                  <button
                    type="button"
                    onClick={() => onCambiarSeccion("datos")}
                    className="cursor-pointer rounded-md px-1.5 py-0.5 text-xs font-medium text-primary underline-offset-4 transition-colors hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    Agregar
                  </button>
                </div>
              )}
            </dd>
          </div>

          <div className="flex min-w-0 flex-col gap-1">
            <dt className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
              <Calendar className="size-3.5 shrink-0" aria-hidden="true" />
              <span>Miembro desde</span>
            </dt>
            <dd className="font-medium text-foreground tabular-nums">
              {formatFecha(usuario.createdAt)}
            </dd>
          </div>
        </dl>

        <div className="flex flex-col gap-2 rounded-xl border border-border bg-surface-subtle/40 p-3 2xl:mt-auto">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-semibold text-foreground">
              Estado de tu perfil
            </span>
            {datosSinGuardar ? (
              <span className="inline-flex items-center gap-1 text-[11px] font-medium text-warning">
                <span className="size-1.5 rounded-full bg-warning" aria-hidden="true" />
                Cambios pendientes
              </span>
            ) : null}
          </div>

          <div className="flex flex-col gap-1">
            {accesos.map((item) => {
              const Icon = item.icon;
              const activo = seccionActiva === item.seccion;
              return (
                <button
                  key={item.seccion}
                  type="button"
                  onClick={() => onCambiarSeccion(item.seccion)}
                  className={cn(
                    "flex w-full cursor-pointer items-center justify-between gap-2 rounded-lg px-2 py-1.5 text-left text-xs select-none touch-manipulation",
                    "transition-[background-color,transform] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] active:scale-[0.98]",
                    "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                    activo
                      ? "bg-segmento font-medium text-foreground shadow-xs"
                      : "text-muted-foreground [@media(hover:hover)_and_(pointer:fine)]:hover:bg-card/70 [@media(hover:hover)_and_(pointer:fine)]:hover:text-foreground",
                  )}
                >
                  <span className="flex min-w-0 items-center gap-2">
                    <Icon
                      className={cn("size-3.5 shrink-0", item.iconClass)}
                      aria-hidden="true"
                    />
                    <span className="truncate">{item.texto}</span>
                  </span>
                  <span
                    className={cn(
                      "shrink-0 text-[11px]",
                      item.metaMono
                        ? "font-mono text-muted-foreground tabular-nums"
                        : "font-medium text-primary",
                    )}
                  >
                    {item.meta}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

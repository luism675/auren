"use client";

import { useEffect, useState } from "react";
import { Check, Copy, MessageCircle } from "lucide-react";
import type { UsuarioDto } from "../../contracts";
import {
  formatTelefonoVisual,
  getNombreCompletoEmpleado,
} from "../lib/formato-empleado";
import { whatsappUrl } from "@/shared/presentation/format";
import {
  AvatarSvgPreview,
  parsearAvatarConfig,
} from "@/shared/presentation/layout/avatar-perfil-selector";
import { Badge } from "@/shared/presentation/ui/badge";
import { cn } from "@/shared/presentation/ui/utils";
import { ActionButton } from "./ui-primitivos-empleados";

export function IdentidadTablaEmpleado({
  usuario,
  seleccionado,
  onAbrirDetalle,
}: {
  usuario: UsuarioDto;
  seleccionado: boolean;
  onAbrirDetalle: () => void;
}) {
  const nombre = getNombreCompletoEmpleado(usuario);
  const pref = parsearAvatarConfig(usuario.avatar);

  return (
    <div className="flex max-w-[290px] min-w-0 items-center gap-3">
      <AvatarSvgPreview
        styleId={pref.styleId}
        seed={`${usuario.email}-${pref.variacion}`}
        size={36}
        className={cn("size-9 shrink-0", !usuario.activo && "opacity-60")}
      />
      <div className="min-w-0 flex-1">
        <button
          type="button"
          dir="auto"
          onClick={(event) => {
            event.stopPropagation();
            onAbrirDetalle();
          }}
          aria-expanded={seleccionado}
          aria-haspopup="dialog"
          aria-label={`Ver detalle de ${nombre}`}
          title={nombre}
          className="max-w-full cursor-pointer truncate rounded text-left font-medium text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          {nombre}
        </button>
        <p dir="auto" title={usuario.email} className="truncate text-xs text-muted-foreground">
          {usuario.email}
        </p>
      </div>
    </div>
  );
}

export function IdentidadMovilEmpleado({ usuario }: { usuario: UsuarioDto }) {
  const nombre = getNombreCompletoEmpleado(usuario);
  const pref = parsearAvatarConfig(usuario.avatar);

  return (
    <div className="flex min-w-0 flex-1 items-center gap-3">
      <AvatarSvgPreview
        styleId={pref.styleId}
        seed={`${usuario.email}-${pref.variacion}`}
        size={36}
        className={cn("size-9 shrink-0", !usuario.activo && "opacity-60")}
      />
      <div className="min-w-0 flex-1">
        <p dir="auto" className="text-sm font-semibold text-foreground wrap-anywhere">
          {nombre}
        </p>
        <p dir="auto" className="truncate text-xs text-muted-foreground">
          {usuario.email}
        </p>
      </div>
    </div>
  );
}

export function TelefonoWhatsApp({
  telefono,
  nombre,
  size = "default",
}: {
  telefono: string | null;
  nombre: string;
  size?: "default" | "compact";
}) {
  if (!telefono) {
    return <span className="text-xs text-muted-foreground">Sin teléfono</span>;
  }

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
        size === "compact" ? "px-1.5 py-0.5 text-xs" : "-mx-2 px-2 py-1 text-sm",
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

export function BotonCopiarCorreo({ email }: { email: string }) {
  const [copiado, setCopiado] = useState(false);

  useEffect(() => {
    if (!copiado) return;
    const timer = setTimeout(() => setCopiado(false), 1800);
    return () => clearTimeout(timer);
  }, [copiado]);

  async function copiar() {
    try {
      await navigator.clipboard.writeText(email);
      setCopiado(true);
    } catch {
      // Portapapeles no disponible en este contexto.
    }
  }

  return (
    <>
      <ActionButton
        type="button"
        variant="outline"
        size="sm"
        onClick={() => {
          void copiar();
        }}
        aria-label={copiado ? "Correo copiado" : "Copiar correo electrónico"}
        className={cn(
          "h-7 rounded-lg px-2 text-xs",
          copiado && "border-success/30 bg-success-soft text-success hover:bg-success-soft",
        )}
      >
        {copiado ? <Check data-icon="inline-start" aria-hidden="true" /> : <Copy data-icon="inline-start" aria-hidden="true" />}
        <span>{copiado ? "Copiado" : "Copiar"}</span>
      </ActionButton>
      <span className="sr-only" aria-live="polite">
        {copiado ? "Correo electrónico copiado al portapapeles" : ""}
      </span>
    </>
  );
}

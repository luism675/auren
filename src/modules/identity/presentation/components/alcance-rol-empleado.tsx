"use client";

import { useEffect, useState } from "react";
import {
  Check,
  CheckCircle2,
  Copy,
  ShieldCheck,
  Smartphone,
  type LucideIcon,
} from "lucide-react";
import type { Rol } from "../../contracts";
import { cn } from "@/shared/presentation/ui/utils";
import { BadgeRolUsuario } from "./badge-rol-usuario";

const INFO_ROL: Record<
  Rol,
  {
    titulo: string;
    entorno: string;
    descripcion: string;
    icon: LucideIcon;
    capacidades: readonly string[];
  }
> = {
  ADMIN: {
    titulo: "Administrador del sistema",
    entorno: "Panel web completo",
    descripcion:
      "Tiene acceso total a la operación comercial, financiera y administrativa, incluyendo gestión de equipo, auditoría y configuración de marca.",
    icon: ShieldCheck,
    capacidades: [
      "Agenda, citas, clientes y catálogo de servicios",
      "Contabilidad, cobros y seguimiento de retención",
      "Gestión de empleados, auditoría y configuración",
    ],
  },
  ASESOR: {
    titulo: "Asesor comercial y operativo",
    entorno: "Panel web comercial y operativo",
    descripcion:
      "Gestiona la relación con clientes, programación de citas y cobros del día a día, sin acceso a configuración crítica ni auditoría.",
    icon: CheckCircle2,
    capacidades: [
      "Programación de citas, calendario y directorio de clientes",
      "Consulta de servicios, registro de cobros y retención",
      "Sin acceso a empleados, auditoría ni configuración",
    ],
  },
  TECNICO: {
    titulo: "Operario en campo",
    entorno: "Aplicación móvil (APK offline-first)",
    descripcion:
      "Opera desde la app móvil en ruta para atender órdenes asignadas y cargar evidencias fotográficas sin depender de conexión continua.",
    icon: Smartphone,
    capacidades: [
      "Agenda diaria ordenada por hora con enlace a Maps",
      "Inicio, captura de evidencias y cierre de servicios en sitio",
      "Sin acceso a las vistas del panel web administrativo",
    ],
  },
};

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
      <button
        type="button"
        onClick={() => {
          void copiar();
        }}
        aria-label={copiado ? "Correo copiado" : "Copiar correo electrónico"}
        className={cn(
          "inline-flex min-h-7 shrink-0 cursor-pointer items-center gap-1 rounded-lg border px-2 py-0.5 text-xs font-medium select-none",
          "transition-[transform,background-color,color,border-color] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)]",
          "active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
          copiado
            ? "border-success/30 bg-success-soft text-success"
            : "border-border bg-card text-muted-foreground [@media(hover:hover)_and_(pointer:fine)]:hover:bg-surface-subtle [@media(hover:hover)_and_(pointer:fine)]:hover:text-foreground",
        )}
      >
        {copiado ? (
          <Check className="size-3 shrink-0" aria-hidden="true" />
        ) : (
          <Copy className="size-3 shrink-0" aria-hidden="true" />
        )}
        <span>{copiado ? "Copiado" : "Copiar"}</span>
      </button>
      <span className="sr-only" aria-live="polite">
        {copiado ? "Correo electrónico copiado al portapapeles" : ""}
      </span>
    </>
  );
}

export function AlcanceRolEmpleado({ rol }: { rol: Rol }) {
  const rolInfo = INFO_ROL[rol];
  const RolIcon = rolInfo.icon;

  return (
    <section className="flex flex-col gap-3 rounded-xl border border-border bg-card p-4">
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-surface-subtle text-primary">
            <RolIcon className="size-4" aria-hidden="true" />
          </span>
          <div className="min-w-0">
            <h4 className="text-sm font-semibold text-foreground">{rolInfo.titulo}</h4>
            <p className="text-xs text-muted-foreground">{rolInfo.entorno}</p>
          </div>
        </div>
        <BadgeRolUsuario rol={rol} />
      </div>

      <p className="text-xs leading-relaxed text-muted-foreground">{rolInfo.descripcion}</p>

      <ul className="flex flex-col gap-2 border-t border-border pt-3">
        {rolInfo.capacidades.map((item) => (
          <li key={item} className="flex items-start gap-2 text-xs text-foreground">
            <Check className="mt-0.5 size-3.5 shrink-0 text-primary" aria-hidden="true" />
            <span>{item}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}

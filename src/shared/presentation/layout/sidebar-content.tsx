"use client";

import Link from "next/link";
import {
  Activity,
  Calendar,
  CalendarDays,
  HeartHandshake,
  LayoutDashboard,
  Settings,
  UserCog,
  Users,
  Wallet,
  Wrench,
  type LucideIcon,
} from "lucide-react";
import type { Rol } from "@/shared/application/actor";
import { Badge, type BadgeProps } from "@/shared/presentation/ui/badge";
import { cn } from "@/shared/presentation/ui/utils";
import { AvatarPerfilActual } from "./avatar-perfil-selector";
import { MarcaPanel, type MarcaEmpresaPanel } from "./marca-panel";

interface NavItem {
  label: string;
  href: string;
  icon: LucideIcon;
  roles: readonly Rol[];
}

export const NAV_ITEMS: NavItem[] = [
  { label: "Resumen", href: "/resumen", icon: LayoutDashboard, roles: ["ADMIN", "ASESOR"] },
  { label: "Citas", href: "/citas", icon: Calendar, roles: ["ADMIN", "ASESOR"] },
  { label: "Calendario", href: "/calendario", icon: CalendarDays, roles: ["ADMIN", "ASESOR"] },
  { label: "Clientes", href: "/clientes", icon: Users, roles: ["ADMIN", "ASESOR"] },
  { label: "Servicios", href: "/servicios", icon: Wrench, roles: ["ADMIN", "ASESOR"] },
  { label: "Contabilidad", href: "/contabilidad", icon: Wallet, roles: ["ADMIN", "ASESOR"] },
  { label: "Retención", href: "/retencion", icon: HeartHandshake, roles: ["ADMIN", "ASESOR"] },
  { label: "Empleados", href: "/empleados", icon: UserCog, roles: ["ADMIN"] },
  { label: "Auditoría", href: "/auditoria", icon: Activity, roles: ["ADMIN"] },
  { label: "Configuración", href: "/configuracion", icon: Settings, roles: ["ADMIN"] },
];

export interface UsuarioPanelResumen {
  nombre: string;
  apellido: string;
  email: string;
  rol: Rol;
  avatar?: string | null;
}

const ROL_BADGE_CONFIG: Record<
  Rol,
  { label: string; variant: NonNullable<BadgeProps["variant"]> }
> = {
  ADMIN: { label: "Admin", variant: "reprogrammed" },
  ASESOR: { label: "Asesor", variant: "info" },
  TECNICO: { label: "Operario", variant: "warning" },
};

export function SidebarContent({
  pathname,
  usuario,
  marca,
  onNavigate,
}: {
  pathname: string;
  usuario?: UsuarioPanelResumen | null;
  marca?: MarcaEmpresaPanel | null;
  onNavigate?: () => void;
}) {
  const rolEfectivo: Rol = usuario?.rol ?? "ADMIN";
  const badgeRol = ROL_BADGE_CONFIG[rolEfectivo];
  const visibleItems = NAV_ITEMS.filter((item) => item.roles.includes(rolEfectivo));
  const nombreVisible = usuario
    ? `${usuario.nombre} ${usuario.apellido}`.trim()
    : "Administrador";
  const subtituloVisible = usuario?.email ?? "Auren Fumigación";

  return (
    <div className="flex h-full flex-col justify-between p-4">
      <div className="space-y-6">
        <Link
          href="/resumen"
          onClick={onNavigate}
          className="flex items-center gap-2.5 rounded-xl px-2 py-1.5 text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <MarcaPanel marca={marca} />
        </Link>

        {visibleItems.length > 0 ? (
          <nav aria-label="Navegación principal" className="space-y-1">
            {visibleItems.map((item) => {
              const Icon = item.icon;
              const isActive = pathname === item.href || pathname.startsWith(`${item.href}/`);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={onNavigate}
                  aria-current={isActive ? "page" : undefined}
                  className={cn(
                    "flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium",
                    "transition-[background-color,color] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)]",
                    "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                    isActive
                      ? "bg-surface-subtle text-foreground"
                      : "text-muted-foreground hover:bg-surface-subtle/60 hover:text-foreground",
                  )}
                >
                  <Icon
                    className={cn(
                      "h-4 w-4 shrink-0",
                      isActive ? "text-primary" : "text-muted-foreground",
                    )}
                  />
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </nav>
        ) : (
          <div className="rounded-xl border border-border bg-surface-subtle/50 p-3 text-xs leading-relaxed text-muted-foreground">
            El rol <span className="font-medium text-foreground">Operario</span> utiliza la aplicación móvil nativa (APK offline-first) para gestionar sus órdenes en campo.
          </div>
        )}
      </div>

      <Link
        href="/perfil"
        onClick={onNavigate}
        aria-current={pathname === "/perfil" ? "page" : undefined}
        title="Configuración de mi perfil"
        className={cn(
          "block rounded-xl border p-3 transition-colors duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
          pathname === "/perfil"
            ? "border-primary/40 bg-surface-subtle"
            : "border-border bg-background/70 hover:bg-surface-subtle/60",
        )}
      >
        <div className="flex items-center justify-between gap-2">
          <div className="flex min-w-0 items-center gap-2.5">
            <AvatarPerfilActual
              seedBase={usuario?.email ?? nombreVisible}
              avatar={usuario?.avatar}
              className="h-9 w-9 ring-1 ring-border"
            />
            <div className="min-w-0">
              <p className="truncate text-xs font-semibold text-foreground">{nombreVisible}</p>
              <p className="truncate text-[11px] text-muted-foreground">{subtituloVisible}</p>
            </div>
          </div>
          <Badge variant={badgeRol.variant} dot className="shrink-0">
            {badgeRol.label}
          </Badge>
        </div>
      </Link>
    </div>
  );
}

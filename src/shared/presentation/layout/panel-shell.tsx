"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Activity,
  Calendar,
  CalendarDays,
  HeartHandshake,
  LayoutDashboard,
  Menu,
  Settings,
  ShieldCheck,
  UserCog,
  Users,
  Wallet,
  Wrench,
  X,
  type LucideIcon,
} from "lucide-react";
import type { Rol } from "@/shared/application/actor";
import { Badge, type BadgeProps } from "@/shared/presentation/ui/badge";
import { cn } from "@/shared/presentation/ui/utils";
import { AccionesHeader } from "./acciones-header";
import { AvatarPerfilActual } from "./avatar-perfil-selector";
import { useActividadSesion } from "./use-actividad-sesion";

interface NavItem {
  label: string;
  href: string;
  icon: LucideIcon;
  roles: readonly Rol[];
}

const NAV_ITEMS: NavItem[] = [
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

function SidebarContent({
  pathname,
  usuario,
  onNavigate,
}: {
  pathname: string;
  usuario?: UsuarioPanelResumen | null;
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
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-primary text-primary-foreground">
            <ShieldCheck className="h-5 w-5" />
          </span>
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold tracking-[-0.01em]">Auren Control</p>
            <p className="truncate text-xs text-muted-foreground">Fumigación y plagas</p>
          </div>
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

export function PanelShell({
  children,
  usuario,
}: {
  children: React.ReactNode;
  usuario?: UsuarioPanelResumen | null;
}) {
  const pathname = usePathname();
  useActividadSesion(pathname);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const rolEfectivo: Rol = usuario?.rol ?? "ADMIN";
  const matchedNav = NAV_ITEMS.find(
    (item) => pathname === item.href || pathname.startsWith(`${item.href}/`),
  );
  const sinAccesoRuta =
    rolEfectivo === "TECNICO" || Boolean(matchedNav && !matchedNav.roles.includes(rolEfectivo));

  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") setMobileMenuOpen(false);
    }
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, []);

  return (
    <div className="min-h-dvh bg-background p-3 sm:p-4 md:h-dvh md:overflow-hidden lg:p-5">
      <div className="flex w-full gap-5 md:h-full md:min-h-0">
        <aside className="hidden w-60 shrink-0 lg:block lg:h-full">
          <div className="h-full rounded-2xl border border-border bg-card shadow-card">
            <SidebarContent pathname={pathname} usuario={usuario} />
          </div>
        </aside>

        {mobileMenuOpen ? (
          <div
            className="fixed inset-0 z-40 lg:hidden"
            role="dialog"
            aria-modal="true"
            aria-label="Menú lateral"
          >
            <div
              className="fixed inset-0 bg-foreground/20 backdrop-blur-[1px] transition-opacity duration-200"
              onClick={() => setMobileMenuOpen(false)}
            />
            <div className="fixed inset-y-3 left-3 z-50 w-64 rounded-2xl border border-border bg-card shadow-popover transition-transform duration-200 ease-[cubic-bezier(0.32,0.72,0,1)]">
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                aria-label="Cerrar menú"
                className="absolute top-3.5 right-3.5 rounded-lg p-1.5 text-muted-foreground hover:bg-surface-subtle hover:text-foreground"
              >
                <X className="h-4 w-4" />
              </button>
              <SidebarContent
                pathname={pathname}
                usuario={usuario}
                onNavigate={() => setMobileMenuOpen(false)}
              />
            </div>
          </div>
        ) : null}

        <div className="flex min-w-0 flex-1 flex-col gap-4 md:h-full md:min-h-0">
          <header className="flex shrink-0 items-center justify-between gap-3 border-b border-border/70 pb-3">
            <div className="flex min-w-0 items-center gap-3">
              <button
                type="button"
                onClick={() => setMobileMenuOpen(true)}
                aria-label="Abrir menú"
                className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-border bg-card text-foreground shadow-card transition-transform duration-150 active:scale-[0.97] lg:hidden"
              >
                <Menu className="h-5 w-5" />
              </button>
              <Link
                href="/resumen"
                className="flex min-w-0 items-center gap-2 text-sm font-semibold text-foreground lg:hidden"
              >
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-primary text-primary-foreground">
                  <ShieldCheck className="h-4 w-4" />
                </span>
                <span className="truncate">Auren Control</span>
              </Link>
            </div>

            <AccionesHeader rol={usuario?.rol ?? "ADMIN"} />
          </header>

          <main className="flex min-h-0 min-w-0 flex-1 flex-col md:overflow-hidden">
            {sinAccesoRuta ? (
              <div className="flex flex-1 items-center justify-center p-6">
                <div className="max-w-md rounded-2xl border border-border bg-card p-6 text-center shadow-card">
                  <p className="text-base font-semibold text-foreground">
                    {rolEfectivo === "TECNICO"
                      ? "Acceso exclusivo desde la app móvil (APK)"
                      : "Sección reservada para administradores"}
                  </p>
                  <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                    {rolEfectivo === "TECNICO"
                      ? "Las cuentas de operario trabajan desde la aplicación nativa offline-first para operar en campo sin depender de datos móviles o Wi-Fi."
                      : "Tu rol actual (Asesor) no tiene permisos para acceder a esta sección del panel."}
                  </p>
                </div>
              </div>
            ) : (
              children
            )}
          </main>
        </div>
      </div>
    </div>
  );
}

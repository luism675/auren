"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Activity,
  Calendar,
  CalendarDays,
  ExternalLink,
  HeartHandshake,
  LogOut,
  Menu,
  Plus,
  Settings,
  ShieldCheck,
  UserCog,
  UserPlus,
  Users,
  Wallet,
  Wrench,
  X,
  type LucideIcon,
} from "lucide-react";
import type { Rol } from "@/shared/application/actor";
import { cn } from "@/shared/presentation/ui/utils";

interface NavItem {
  label: string;
  href: string;
  icon: LucideIcon;
  roles: readonly Rol[];
}

const NAV_ITEMS: NavItem[] = [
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

const ROL_ACTUAL: Rol = "ADMIN";

function SidebarContent({
  pathname,
  onNavigate,
}: {
  pathname: string;
  onNavigate?: () => void;
}) {
  const visibleItems = NAV_ITEMS.filter((item) => item.roles.includes(ROL_ACTUAL));

  return (
    <div className="flex h-full flex-col justify-between p-4">
      <div className="space-y-6">
        <Link
          href="/citas"
          onClick={onNavigate}
          className="flex items-center gap-2.5 rounded-xl px-2 py-1.5 text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary text-primary-foreground">
            <ShieldCheck className="h-5 w-5" />
          </span>
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold tracking-[-0.01em]">Auren Control</p>
            <p className="truncate text-xs text-muted-foreground">Fumigación y plagas</p>
          </div>
        </Link>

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
                <Icon className={cn("h-4 w-4 shrink-0", isActive ? "text-primary" : "text-muted-foreground")} />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>
      </div>

      <div className="space-y-2">
        <div className="rounded-xl border border-border bg-background/70 px-3 py-2.5">
          <p className="truncate text-xs font-medium text-foreground">Administrador</p>
          <p className="truncate text-xs text-muted-foreground">Auren Fumigación · Demo</p>
        </div>
        <div className="grid grid-cols-2 gap-1.5">
          <Link
            href="/portal/demo-cliente"
            onClick={onNavigate}
            className="flex items-center justify-center gap-1.5 rounded-xl border border-border bg-card px-2.5 py-2 text-xs font-medium text-foreground transition-colors duration-150 hover:bg-surface-subtle focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <ExternalLink className="h-3.5 w-3.5 shrink-0 text-primary" aria-hidden="true" />
            <span className="truncate">Portal</span>
          </Link>
          <Link
            href="/iniciar-sesion"
            onClick={onNavigate}
            className="flex items-center justify-center gap-1.5 rounded-xl border border-border bg-card px-2.5 py-2 text-xs font-medium text-muted-foreground transition-colors duration-150 hover:bg-surface-subtle hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <LogOut className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span className="truncate">Salir</span>
          </Link>
        </div>
      </div>
    </div>
  );
}

export function PanelShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [quickMenuOpen, setQuickMenuOpen] = useState(false);
  const quickMenuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setQuickMenuOpen(false);
        setMobileMenuOpen(false);
      }
    }
    function handleClickOutside(event: MouseEvent) {
      if (quickMenuRef.current && !quickMenuRef.current.contains(event.target as Node)) {
        setQuickMenuOpen(false);
      }
    }
    document.addEventListener("keydown", handleKeyDown);
    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  return (
    <div className="min-h-dvh bg-background p-3 sm:p-4 md:h-dvh md:overflow-hidden lg:p-5">
      <div className="flex w-full gap-5 md:h-full md:min-h-0">
        <aside className="hidden w-60 shrink-0 lg:block lg:h-full">
          <div className="h-full rounded-2xl border border-border bg-card shadow-card">
            <SidebarContent pathname={pathname} />
          </div>
        </aside>

        {mobileMenuOpen ? (
          <div className="fixed inset-0 z-40 lg:hidden" role="dialog" aria-modal="true" aria-label="Menú lateral">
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
              <SidebarContent pathname={pathname} onNavigate={() => setMobileMenuOpen(false)} />
            </div>
          </div>
        ) : null}

        <div className="flex min-w-0 flex-1 flex-col gap-4 md:h-full md:min-h-0">
          <header className="flex shrink-0 items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setMobileMenuOpen(true)}
                aria-label="Abrir menú"
                className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-border bg-card text-foreground shadow-card transition-transform duration-150 active:scale-[0.97] lg:hidden"
              >
                <Menu className="h-5 w-5" />
              </button>
              <Link
                href="/citas"
                className="flex items-center gap-2 text-sm font-semibold text-foreground lg:hidden"
              >
                <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-primary text-primary-foreground">
                  <ShieldCheck className="h-4 w-4" />
                </span>
                <span>Auren Control</span>
              </Link>
            </div>

            <div className="relative ml-auto" ref={quickMenuRef}>
              <button
                type="button"
                onClick={() => setQuickMenuOpen((prev) => !prev)}
                aria-expanded={quickMenuOpen}
                aria-haspopup="menu"
                aria-label="Crear nuevo registro"
                className={cn(
                  "inline-flex h-10 w-10 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-card",
                  "transition-[transform,background-color] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)]",
                  "hover:bg-primary/92 active:scale-[0.96] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2",
                )}
              >
                <Plus className={cn("h-5 w-5 transition-transform duration-150", quickMenuOpen && "rotate-45")} />
              </button>

              {quickMenuOpen ? (
                <div
                  role="menu"
                  className={cn(
                    "absolute top-12 right-0 z-30 w-52 origin-top-right rounded-2xl border border-border bg-popover p-1.5 shadow-popover",
                    "transition-[transform,opacity] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)]",
                    "starting:scale-95 starting:opacity-0",
                  )}
                >
                  <Link
                    href="/citas/nueva"
                    role="menuitem"
                    onClick={() => setQuickMenuOpen(false)}
                    className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-medium text-foreground transition-colors duration-150 hover:bg-surface-subtle"
                  >
                    <Calendar className="h-4 w-4 text-primary" />
                    <span>Nueva cita</span>
                  </Link>
                  <Link
                    href="/clientes/nuevo"
                    role="menuitem"
                    onClick={() => setQuickMenuOpen(false)}
                    className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-medium text-foreground transition-colors duration-150 hover:bg-surface-subtle"
                  >
                    <UserPlus className="h-4 w-4 text-primary" />
                    <span>Nuevo cliente</span>
                  </Link>
                  <Link
                    href="/contabilidad"
                    role="menuitem"
                    onClick={() => setQuickMenuOpen(false)}
                    className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-medium text-foreground transition-colors duration-150 hover:bg-surface-subtle"
                  >
                    <Wallet className="h-4 w-4 text-primary" />
                    <span>Contabilidad</span>
                  </Link>
                  <Link
                    href="/servicios"
                    role="menuitem"
                    onClick={() => setQuickMenuOpen(false)}
                    className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-medium text-foreground transition-colors duration-150 hover:bg-surface-subtle"
                  >
                    <Wrench className="h-4 w-4 text-primary" />
                    <span>Gestionar servicios</span>
                  </Link>
                  <Link
                    href="/empleados"
                    role="menuitem"
                    onClick={() => setQuickMenuOpen(false)}
                    className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-medium text-foreground transition-colors duration-150 hover:bg-surface-subtle"
                  >
                    <UserCog className="h-4 w-4 text-primary" />
                    <span>Gestionar empleados</span>
                  </Link>
                </div>
              ) : null}
            </div>
          </header>

          <main className="flex min-h-0 min-w-0 flex-1 flex-col md:overflow-hidden">
            {children}
          </main>
        </div>
      </div>
    </div>
  );
}

"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, X } from "lucide-react";
import type { Rol } from "@/shared/application/actor";
import { COOKIE_SIDEBAR, guardarPreferencia } from "@/shared/presentation/preferencias-panel";
import { cn } from "@/shared/presentation/ui/utils";
import { AccionesHeader } from "./acciones-header";
import { MarcaPanel, type MarcaEmpresaPanel } from "./marca-panel";
import { NAV_ITEMS, SidebarContent, type UsuarioPanelResumen } from "./sidebar-content";
import { useActividadSesion } from "./use-actividad-sesion";

/** Icono de barra lateral: el panel interior se recoge cuando la barra está oculta. */
function IconoSidebar({ oculto }: { oculto: boolean }) {
  return (
    <svg viewBox="0 0 20 20" className="h-5 w-5" fill="none" aria-hidden="true">
      <rect x="2.5" y="3.5" width="15" height="13" rx="3" stroke="currentColor" strokeWidth="1.5" />
      <rect
        x="4.75"
        y="5.75"
        width="4.5"
        height="8.5"
        rx="1.25"
        fill="currentColor"
        className={cn(
          "origin-left transition-transform duration-300 ease-[cubic-bezier(0.32,0.72,0,1)] [transform-box:fill-box]",
          oculto && "scale-x-[0.3]",
        )}
      />
    </svg>
  );
}

export function PanelShell({
  children,
  usuario,
  marca,
  sidebarOcultoInicial = false,
}: {
  children: React.ReactNode;
  usuario?: UsuarioPanelResumen | null;
  marca?: MarcaEmpresaPanel | null;
  sidebarOcultoInicial?: boolean;
}) {
  const pathname = usePathname();
  useActividadSesion(pathname);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [sidebarOculto, setSidebarOculto] = useState(sidebarOcultoInicial);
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

  function alternarSidebar() {
    const oculto = !sidebarOculto;
    setSidebarOculto(oculto);
    guardarPreferencia(COOKIE_SIDEBAR, oculto ? "oculto" : "visible");
  }

  return (
    <div className="relative min-h-dvh bg-background p-3 sm:p-4 md:h-dvh md:overflow-hidden lg:p-5">
      <div className="flex w-full gap-5 md:h-full md:min-h-0">
        {/* El margen negativo (ancho + gap) saca la barra de pantalla y entrega su espacio al contenido */}
        <aside
          id="panel-sidebar"
          inert={sidebarOculto}
          className={cn(
            "hidden w-60 shrink-0 lg:block lg:h-full",
            "transition-[margin-left,opacity,visibility] duration-300 ease-[cubic-bezier(0.32,0.72,0,1)]",
            sidebarOculto && "invisible -ml-65 opacity-0",
          )}
        >
          <div className="h-full rounded-2xl border border-border bg-card shadow-card">
            <SidebarContent pathname={pathname} usuario={usuario} marca={marca} />
          </div>
        </aside>

          <div
            inert={!mobileMenuOpen}
            className={cn(
              "fixed inset-0 z-40 transition-[visibility] duration-300 lg:hidden",
              !mobileMenuOpen && "invisible",
            )}
            role="dialog"
            aria-modal="true"
            aria-label="Menú lateral"
          >
            <div
              className={cn(
                "fixed inset-0 bg-scrim backdrop-blur-[1px] transition-opacity duration-300 ease-[cubic-bezier(0.32,0.72,0,1)]",
                !mobileMenuOpen && "opacity-0",
              )}
              onClick={() => setMobileMenuOpen(false)}
            />
            <div
              className={cn(
                "fixed inset-y-3 left-3 z-50 w-64 rounded-2xl border border-border bg-card shadow-popover",
                "transition-transform duration-300 ease-[cubic-bezier(0.32,0.72,0,1)]",
                !mobileMenuOpen && "-translate-x-[calc(100%+1.5rem)]",
              )}
            >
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
                marca={marca}
                onNavigate={() => setMobileMenuOpen(false)}
              />
            </div>
          </div>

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
              <button
                type="button"
                onClick={alternarSidebar}
                aria-expanded={!sidebarOculto}
                aria-controls="panel-sidebar"
                aria-label="Menú lateral"
                title={sidebarOculto ? "Mostrar menú lateral" : "Ocultar menú lateral"}
                className={cn(
                  "hidden h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-xl text-muted-foreground lg:inline-flex",
                  "transition-[transform,background-color,color] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] active:scale-[0.97]",
                  "hover:bg-surface-subtle hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                )}
              >
                <IconoSidebar oculto={sidebarOculto} />
              </button>
              <Link
                href="/resumen"
                className="flex min-w-0 items-center gap-2 text-sm font-semibold text-foreground lg:hidden"
              >
                <MarcaPanel marca={marca} compacta />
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

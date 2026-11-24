"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Calendar, ChevronDown, ExternalLink, LogOut, Plus, UserPlus } from "lucide-react";
import type { Rol } from "@/shared/application/actor";
import { apiFetch } from "@/shared/presentation/api-client";
import { buttonVariants } from "@/shared/presentation/ui/button";
import { cn } from "@/shared/presentation/ui/utils";

/** Solo acciones que crean algo. Las páginas viven en la navegación lateral. */
const ACCIONES_RAPIDAS = [
  { href: "/citas/nueva", label: "Nueva cita", icon: Calendar },
  { href: "/clientes/nuevo", label: "Nuevo cliente", icon: UserPlus },
] as const;

const BASE_SECUNDARIA = cn(
  buttonVariants({ variant: "outline", size: "md" }),
  "w-10 px-0 sm:w-auto sm:px-3.5",
);

const BASE_TERCIARIA = cn(
  buttonVariants({ variant: "ghost", size: "md" }),
  "w-10 px-0 text-muted-foreground hover:text-foreground sm:w-auto sm:px-3",
);

export function AccionesHeader({ rol = "ADMIN" }: { rol?: Rol }) {
  const router = useRouter();
  const [abierto, setAbierto] = useState(false);
  const [saliendo, setSaliendo] = useState(false);
  const contenedorRef = useRef<HTMLDivElement>(null);
  const puedeGestionarComercial = rol === "ADMIN" || rol === "ASESOR";

  async function handleLogout() {
    if (saliendo) return;
    setSaliendo(true);
    try {
      await apiFetch("/api/auth/logout", { method: "POST" });
    } catch {
      // Ignoramos error de red al salir y redirigimos al login
    } finally {
      router.push("/iniciar-sesion");
      router.refresh();
      setSaliendo(false);
    }
  }

  useEffect(() => {
    if (!abierto) return;

    function alPresionarTecla(event: KeyboardEvent) {
      if (event.key === "Escape") setAbierto(false);
    }
    function alClicFuera(event: MouseEvent) {
      if (contenedorRef.current && !contenedorRef.current.contains(event.target as Node)) {
        setAbierto(false);
      }
    }

    document.addEventListener("keydown", alPresionarTecla);
    document.addEventListener("mousedown", alClicFuera);
    return () => {
      document.removeEventListener("keydown", alPresionarTecla);
      document.removeEventListener("mousedown", alClicFuera);
    };
  }, [abierto]);

  return (
    <div className="flex items-center gap-1.5">
      {puedeGestionarComercial ? (
        <Link
          href="/portal/demo-cliente"
          aria-label="Portal del cliente"
          title="Portal del cliente"
          className={BASE_SECUNDARIA}
        >
          <ExternalLink className="h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
          <span className="hidden sm:inline">Portal</span>
        </Link>
      ) : null}

      <button
        type="button"
        onClick={() => void handleLogout()}
        disabled={saliendo}
        aria-label="Salir de la sesión"
        title="Salir"
        className={cn(BASE_TERCIARIA, "cursor-pointer")}
      >
        <LogOut className="h-4 w-4 shrink-0" aria-hidden="true" />
        <span className="hidden sm:inline">{saliendo ? "Saliendo..." : "Salir"}</span>
      </button>

      {puedeGestionarComercial ? (
        <>
          <span className="mx-1 hidden h-6 w-px bg-border sm:block" aria-hidden="true" />

          <div className="relative" ref={contenedorRef}>
            <button
              type="button"
              onClick={() => setAbierto((prev) => !prev)}
              aria-expanded={abierto}
              aria-haspopup="menu"
              aria-label="Nuevo: crear cita o cliente"
              className={cn(
                buttonVariants({ variant: "primary", size: "md" }),
                "w-10 px-0 sm:w-auto sm:px-3.5",
              )}
            >
              <Plus className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span className="hidden sm:inline">Nuevo</span>
              <ChevronDown
                className={cn(
                  "hidden h-3.5 w-3.5 shrink-0 opacity-70 transition-transform duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] sm:block",
                  abierto && "rotate-180",
                )}
                aria-hidden="true"
              />
            </button>

            {abierto ? (
              <div
                role="menu"
                aria-label="Crear registro"
                className={cn(
                  "absolute top-12 right-0 z-30 w-52 origin-top-right rounded-2xl border border-border bg-popover p-1.5 shadow-popover",
                  "transition-[transform,opacity] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)]",
                  "starting:scale-95 starting:opacity-0",
                )}
              >
                {ACCIONES_RAPIDAS.map((accion) => {
                  const Icono = accion.icon;
                  return (
                    <Link
                      key={accion.href}
                      href={accion.href}
                      role="menuitem"
                      onClick={() => setAbierto(false)}
                      className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-medium text-foreground transition-colors duration-150 hover:bg-surface-subtle focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    >
                      <Icono className="h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
                      <span>{accion.label}</span>
                    </Link>
                  );
                })}
              </div>
            ) : null}
          </div>
        </>
      ) : null}
    </div>
  );
}

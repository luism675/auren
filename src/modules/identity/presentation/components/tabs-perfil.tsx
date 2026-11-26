"use client";

import { useCallback, useLayoutEffect, useRef, useState } from "react";
import { ShieldCheck, Sparkles, UserCheck, type LucideIcon } from "lucide-react";
import { cn } from "@/shared/presentation/ui/utils";

export type SeccionPerfil = "avatar" | "datos" | "seguridad";

interface TabItem {
  value: SeccionPerfil;
  label: string;
  icon: LucideIcon;
}

const TABS_PERFIL: ReadonlyArray<TabItem> = [
  { value: "avatar", label: "Avatar", icon: Sparkles },
  { value: "datos", label: "Datos", icon: UserCheck },
  { value: "seguridad", label: "Seguridad", icon: ShieldCheck },
];

export function getTabIdsPerfil(seccion: SeccionPerfil) {
  return {
    tabId: `perfil-tab-${seccion}`,
    panelId: `perfil-panel-${seccion}`,
  };
}

export function TabsPerfil({
  valor,
  onChange,
  datosSinGuardar = false,
}: {
  valor: SeccionPerfil;
  onChange: (next: SeccionPerfil) => void;
  datosSinGuardar?: boolean;
}) {
  const containerRef = useRef<HTMLDivElement>(null);
  const buttonRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const [clipInset, setClipInset] = useState<string | null>(null);

  const updateClip = useCallback(() => {
    const container = containerRef.current;
    const activeButton = buttonRefs.current[valor];
    if (!container || !activeButton) return;

    const top = activeButton.offsetTop;
    const left = activeButton.offsetLeft;
    const right = Math.max(0, container.clientWidth - (left + activeButton.offsetWidth));
    const bottom = Math.max(0, container.clientHeight - (top + activeButton.offsetHeight));
    setClipInset(`inset(${top}px ${right}px ${bottom}px ${left}px round 10px)`);
  }, [valor]);

  useLayoutEffect(() => {
    updateClip();
    const container = containerRef.current;
    if (!container || typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(updateClip);
    observer.observe(container);
    return () => observer.disconnect();
  }, [updateClip]);

  function handleKeyDown(index: number, event: React.KeyboardEvent<HTMLButtonElement>) {
    let nextIndex = index;
    if (event.key === "ArrowRight") {
      nextIndex = (index + 1) % TABS_PERFIL.length;
    } else if (event.key === "ArrowLeft") {
      nextIndex = (index - 1 + TABS_PERFIL.length) % TABS_PERFIL.length;
    } else if (event.key === "Home") {
      nextIndex = 0;
    } else if (event.key === "End") {
      nextIndex = TABS_PERFIL.length - 1;
    } else {
      return;
    }

    event.preventDefault();
    const nextTab = TABS_PERFIL[nextIndex];
    if (!nextTab) return;
    onChange(nextTab.value);
    buttonRefs.current[nextTab.value]?.focus();
  }

  return (
    <div
      ref={containerRef}
      role="tablist"
      aria-label="Secciones de mi perfil"
      className="relative grid w-full grid-cols-3 gap-1 rounded-2xl border border-border bg-card p-1.5 shadow-card sm:inline-grid sm:w-auto sm:min-w-[360px]"
    >
      {TABS_PERFIL.map((tab, index) => {
        const Icon = tab.icon;
        const activo = valor === tab.value;
        const { tabId, panelId } = getTabIdsPerfil(tab.value);
        const mostrarPuntoPendiente = tab.value === "datos" && datosSinGuardar;

        return (
          <button
            key={tab.value}
            ref={(el) => {
              buttonRefs.current[tab.value] = el;
            }}
            id={tabId}
            type="button"
            role="tab"
            aria-selected={activo}
            aria-controls={panelId}
            tabIndex={activo ? 0 : -1}
            onClick={() => onChange(tab.value)}
            onKeyDown={(e) => handleKeyDown(index, e)}
            className={cn(
              "relative inline-flex min-h-10 cursor-pointer items-center justify-center gap-1.5 rounded-[10px] px-3 py-2 text-xs font-semibold select-none touch-manipulation sm:px-4 sm:text-sm",
              "transition-[color,transform,background-color] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)]",
              "active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
              "[@media(hover:hover)_and_(pointer:fine)]:hover:bg-surface-subtle/60 [@media(hover:hover)_and_(pointer:fine)]:hover:text-foreground",
              activo && !clipInset
                ? "bg-primary text-primary-foreground"
                : "text-muted-foreground",
            )}
          >
            <Icon className="size-4 shrink-0" aria-hidden="true" />
            <span className="truncate">{tab.label}</span>
            {mostrarPuntoPendiente ? (
              <span
                className="size-1.5 shrink-0 rounded-full bg-warning"
                title="Cambios sin guardar"
                aria-label="Cambios sin guardar"
              />
            ) : null}
          </button>
        );
      })}

      {clipInset ? (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 grid grid-cols-3 gap-1 p-1.5 transition-[clip-path] duration-250 ease-[cubic-bezier(0.77,0,0.175,1)] motion-reduce:transition-none"
          style={{ clipPath: clipInset }}
        >
          {TABS_PERFIL.map((tab) => {
            const Icon = tab.icon;
            const mostrarPuntoPendiente = tab.value === "datos" && datosSinGuardar;
            return (
              <span
                key={tab.value}
                className="inline-flex min-h-10 items-center justify-center gap-1.5 rounded-[10px] bg-primary px-3 py-2 text-xs font-semibold text-primary-foreground sm:px-4 sm:text-sm"
              >
                <Icon className="size-4 shrink-0" aria-hidden="true" />
                <span className="truncate">{tab.label}</span>
                {mostrarPuntoPendiente ? (
                  <span className="size-1.5 shrink-0 rounded-full bg-highlight" />
                ) : null}
              </span>
            );
          })}
        </div>
      ) : null}
    </div>
  );
}

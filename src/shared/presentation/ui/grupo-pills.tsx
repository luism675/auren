"use client";

import { useCallback, useLayoutEffect, useRef, useState } from "react";
import { cn } from "./utils";

export interface OpcionPill<T extends string> {
  value: T;
  label: string;
}

export function GrupoPills<T extends string>({
  label,
  opciones,
  valor,
  onChange,
  className,
}: {
  label: string;
  opciones: ReadonlyArray<OpcionPill<T>>;
  valor: T;
  onChange: (next: T) => void;
  className?: string;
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
    setClipInset(`inset(${top}px ${right}px ${bottom}px ${left}px round 8px)`);
  }, [valor]);

  useLayoutEffect(() => {
    updateClip();
    const container = containerRef.current;
    if (!container || typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(updateClip);
    observer.observe(container);
    return () => observer.disconnect();
  }, [updateClip]);

  return (
    <div
      ref={containerRef}
      role="group"
      aria-label={label}
      className={cn(
        "relative inline-flex flex-wrap items-center gap-0.5 rounded-xl border border-border bg-card p-1 shadow-xs",
        className,
      )}
    >
      {opciones.map((opcion) => {
        const activo = valor === opcion.value;
        return (
          <button
            key={opcion.value}
            ref={(el) => {
              buttonRefs.current[opcion.value] = el;
            }}
            type="button"
            aria-pressed={activo}
            onClick={() => onChange(opcion.value)}
            className={cn(
              "inline-flex cursor-pointer items-center justify-center rounded-lg px-3 py-1.5 text-xs font-medium text-muted-foreground transition-[color,transform] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] active:scale-[0.97] [@media(hover:hover)_and_(pointer:fine)]:hover:bg-surface-subtle/60 [@media(hover:hover)_and_(pointer:fine)]:hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
              activo && !clipInset && "bg-primary text-primary-foreground",
              activo && clipInset && "text-foreground",
            )}
          >
            {opcion.label}
          </button>
        );
      })}

      {clipInset ? (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 flex flex-wrap items-center gap-0.5 p-1 transition-[clip-path] duration-250 ease-[cubic-bezier(0.77,0,0.175,1)] motion-reduce:transition-none"
          style={{ clipPath: clipInset }}
        >
          {opciones.map((opcion) => (
            <span
              key={opcion.value}
              className="inline-flex items-center justify-center rounded-lg bg-primary px-3 py-1.5 text-xs font-medium text-primary-foreground"
            >
              {opcion.label}
            </span>
          ))}
        </div>
      ) : null}
    </div>
  );
}

"use client";

import { useEffect, useState } from "react";
import { Check, ChevronDown, Copy } from "lucide-react";
import type { LogAuditoriaDto } from "../../contracts";
import { cn } from "@/shared/presentation/ui/utils";
import { GridSnapshot, ListaComparacion, ListaSinCambios } from "./comparacion-detalle-log";
import { analizarDetalleCambios, pluralizar } from "./formato-detalle-log";

export function BotonCopiarIp({ ip }: { ip: string }) {
  const [ipCopiada, setIpCopiada] = useState(false);

  useEffect(() => {
    if (!ipCopiada) return;
    const timer = setTimeout(() => setIpCopiada(false), 1800);
    return () => clearTimeout(timer);
  }, [ipCopiada]);

  async function copiarIp() {
    try {
      await navigator.clipboard.writeText(ip);
      setIpCopiada(true);
    } catch {
      // Portapapeles no disponible en este contexto.
    }
  }

  return (
    <>
      <button
        type="button"
        onClick={() => {
          void copiarIp();
        }}
        aria-label={ipCopiada ? "Dirección IP copiada" : "Copiar dirección IP"}
        className={cn(
          "inline-flex min-h-7 shrink-0 cursor-pointer items-center gap-1 rounded-lg border px-2 py-0.5 text-xs font-medium select-none",
          "transition-[transform,background-color,color,border-color] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)]",
          "active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
          ipCopiada
            ? "border-success/30 bg-success-soft text-success"
            : "border-border bg-card text-muted-foreground [@media(hover:hover)_and_(pointer:fine)]:hover:bg-surface-subtle [@media(hover:hover)_and_(pointer:fine)]:hover:text-foreground",
        )}
      >
        {ipCopiada ? (
          <Check className="size-3 shrink-0" aria-hidden="true" />
        ) : (
          <Copy className="size-3 shrink-0" aria-hidden="true" />
        )}
        <span>{ipCopiada ? "Copiada" : "Copiar"}</span>
      </button>
      <span className="sr-only" aria-live="polite">
        {ipCopiada ? "Dirección IP copiada al portapapeles" : ""}
      </span>
    </>
  );
}

export function DetalleCambiosLog({ log }: { log: LogAuditoriaDto }) {
  const [mostrarSinCambios, setMostrarSinCambios] = useState(false);
  const vista = analizarDetalleCambios(log);

  if (vista.modo === "vacio") {
    return (
      <section aria-label="Detalle de cambios" className="flex flex-col gap-2.5">
        <h4 className="text-sm font-semibold text-foreground">Detalle del movimiento</h4>
        <div className="rounded-xl border border-dashed border-border bg-surface-subtle/25 px-4 py-6 text-center text-sm text-muted-foreground">
          Este evento no registró valores antes o después.
        </div>
      </section>
    );
  }

  if (vista.modo === "solo-despues") {
    return (
      <section aria-label="Valores registrados" className="flex flex-col gap-2.5">
        <div className="flex items-center justify-between gap-2">
          <h4 className="text-sm font-semibold text-foreground">
            {log.modulo === "sesiones" ? "Datos de la sesión" : "Valores registrados"}
          </h4>
          <span className="text-xs text-muted-foreground tabular-nums">
            {pluralizar(vista.campos.length, "campo", "campos")}
          </span>
        </div>
        <GridSnapshot campos={vista.campos} variante="neutral" />
      </section>
    );
  }

  if (vista.modo === "solo-antes") {
    return (
      <section aria-label="Valores eliminados" className="flex flex-col gap-2.5">
        <div className="flex items-center justify-between gap-2">
          <h4 className="text-sm font-semibold text-foreground">Valores eliminados</h4>
          <span className="text-xs text-muted-foreground tabular-nums">
            {pluralizar(vista.campos.length, "campo", "campos")}
          </span>
        </div>
        <GridSnapshot campos={vista.campos} variante="eliminado" />
      </section>
    );
  }

  return (
    <section aria-label="Comparación de cambios" className="flex flex-col gap-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-baseline gap-2">
          <h4 className="text-sm font-semibold text-foreground">
            {vista.cambios.length > 0 ? "Cambios registrados" : "Valores del registro"}
          </h4>
          <span className="text-xs text-muted-foreground tabular-nums">
            {vista.cambios.length > 0
              ? pluralizar(vista.cambios.length, "cambio", "cambios")
              : "Sin diferencias entre antes y después"}
          </span>
        </div>

        {vista.cambios.length > 0 && vista.sinCambios.length > 0 ? (
          <button
            type="button"
            aria-expanded={mostrarSinCambios}
            onClick={() => setMostrarSinCambios((prev) => !prev)}
            className={cn(
              "inline-flex min-h-8 cursor-pointer items-center gap-1.5 rounded-lg border border-border bg-card px-2.5 py-1 text-xs font-medium text-muted-foreground select-none",
              "transition-[transform,background-color,color] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)]",
              "active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
              "[@media(hover:hover)_and_(pointer:fine)]:hover:bg-surface-subtle [@media(hover:hover)_and_(pointer:fine)]:hover:text-foreground",
            )}
          >
            <span>
              {mostrarSinCambios
                ? "Ocultar sin cambio"
                : `Ver sin cambio (${vista.sinCambios.length})`}
            </span>
            <ChevronDown
              className={cn(
                "size-3.5 shrink-0 transition-transform duration-200 ease-[cubic-bezier(0.23,1,0.32,1)]",
                mostrarSinCambios && "rotate-180",
              )}
              aria-hidden="true"
            />
          </button>
        ) : null}
      </div>

      {vista.cambios.length > 0 ? <ListaComparacion cambios={vista.cambios} /> : null}

      {vista.cambios.length === 0 || mostrarSinCambios ? (
        <div className="flex flex-col gap-2">
          {vista.cambios.length > 0 ? (
            <p className="text-xs font-medium text-muted-foreground">Campos sin modificaciones</p>
          ) : null}
          <ListaSinCambios filas={vista.sinCambios} />
        </div>
      ) : null}
    </section>
  );
}

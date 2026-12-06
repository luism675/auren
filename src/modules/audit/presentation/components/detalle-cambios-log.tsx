"use client";

import { useEffect, useState } from "react";
import { Check, ChevronDown, Copy } from "lucide-react";
import type { LogAuditoriaDto } from "../../contracts";
import { Button } from "@/shared/presentation/ui/button";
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
      <Button
        type="button"
        variant="outline"
        size="sm"
        onClick={() => {
          void copiarIp();
        }}
        aria-label={ipCopiada ? "Dirección IP copiada" : "Copiar dirección IP"}
        className={cn(
          "h-7 px-2.5 text-xs",
          ipCopiada && "border-success/35 bg-success-soft text-success",
        )}
      >
        {ipCopiada ? (
          <Check data-icon="inline-start" aria-hidden="true" />
        ) : (
          <Copy data-icon="inline-start" aria-hidden="true" />
        )}
        <span>{ipCopiada ? "Copiada" : "Copiar"}</span>
      </Button>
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
      <section aria-label="Detalle de cambios" className="flex flex-col gap-2">
        <h3 className="text-sm font-semibold text-foreground">Detalle del movimiento</h3>
        <p className="border-t border-dashed border-border py-5 text-sm text-muted-foreground">
          Este evento no registró valores antes o después.
        </p>
      </section>
    );
  }

  if (vista.modo === "solo-despues") {
    return (
      <section aria-label="Valores registrados" className="flex flex-col gap-2.5">
        <div className="flex items-baseline justify-between gap-2">
          <h3 className="text-sm font-semibold text-foreground">
            {log.modulo === "sesiones" ? "Datos de la sesión" : "Valores registrados"}
          </h3>
          <span className="shrink-0 text-xs text-muted-foreground tabular-nums">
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
        <div className="flex items-baseline justify-between gap-2">
          <h3 className="text-sm font-semibold text-foreground">Valores eliminados</h3>
          <span className="shrink-0 text-xs text-muted-foreground tabular-nums">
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
          <h3 className="text-sm font-semibold text-foreground">
            {vista.cambios.length > 0 ? "Cambios registrados" : "Valores del registro"}
          </h3>
          <span className="text-xs text-muted-foreground tabular-nums">
            {vista.cambios.length > 0
              ? pluralizar(vista.cambios.length, "cambio", "cambios")
              : "Sin diferencias entre antes y después"}
          </span>
        </div>

        {vista.cambios.length > 0 && vista.sinCambios.length > 0 ? (
          <Button
            type="button"
            variant="outline"
            size="sm"
            aria-expanded={mostrarSinCambios}
            onClick={() => setMostrarSinCambios((prev) => !prev)}
            className="h-8 text-xs"
          >
            <span>
              {mostrarSinCambios
                ? "Ocultar sin cambio"
                : `Ver sin cambio (${vista.sinCambios.length})`}
            </span>
            <ChevronDown
              data-icon="inline-end"
              className={cn(
                "transition-transform duration-200 ease-[cubic-bezier(0.23,1,0.32,1)]",
                mostrarSinCambios && "rotate-180",
              )}
              aria-hidden="true"
            />
          </Button>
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

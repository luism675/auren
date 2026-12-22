"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "./button";

const ENTERO = new Intl.NumberFormat("es-CO");

export interface PaginacionProps {
  pagina: number;
  porPagina: number;
  total: number;
  onPaginaChange: (pagina: number) => void;
  /** Qué se pagina, para lectores de pantalla: "Paginación de órdenes". */
  etiqueta: string;
}

/** Control de página para listas paginadas en el servidor; se oculta si cabe todo en una. */
export function Paginacion({ pagina, porPagina, total, onPaginaChange, etiqueta }: PaginacionProps) {
  const totalPaginas = Math.max(1, Math.ceil(total / porPagina));
  if (totalPaginas <= 1 && pagina <= 1) return null;

  const actual = Math.min(Math.max(1, pagina), totalPaginas);
  const inicio = total === 0 ? 0 : (actual - 1) * porPagina + 1;
  const fin = Math.min(total, actual * porPagina);

  return (
    <nav
      aria-label={etiqueta}
      className="flex shrink-0 flex-wrap items-center justify-between gap-2 border-t border-border bg-card px-4 py-2.5 text-xs text-muted-foreground"
    >
      <p className="tabular-nums" aria-live="polite">
        Mostrando{" "}
        <span className="font-medium text-foreground">
          {ENTERO.format(inicio)}–{ENTERO.format(fin)}
        </span>{" "}
        de <span className="font-medium text-foreground">{ENTERO.format(total)}</span>
      </p>
      <div className="flex items-center gap-1.5">
        <Button variant="outline" size="sm" disabled={pagina <= 1} onClick={() => onPaginaChange(actual === pagina ? pagina - 1 : actual)}>
          <ChevronLeft className="size-4" aria-hidden="true" />
          Anterior
        </Button>
        <span className="px-2 font-medium text-foreground tabular-nums">
          {ENTERO.format(actual)} / {ENTERO.format(totalPaginas)}
        </span>
        <Button variant="outline" size="sm" disabled={actual >= totalPaginas} onClick={() => onPaginaChange(actual + 1)}>
          Siguiente
          <ChevronRight className="size-4" aria-hidden="true" />
        </Button>
      </div>
    </nav>
  );
}

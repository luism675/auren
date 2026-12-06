"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/shared/presentation/ui/button";
import { formatEntero } from "./formato-detalle-log";

export interface PaginacionAuditoriaProps {
  pagina: number;
  porPagina: number;
  total: number;
  onPaginaChange: (next: number) => void;
}

export function PaginacionAuditoria({
  pagina,
  porPagina,
  total,
  onPaginaChange,
}: PaginacionAuditoriaProps) {
  const totalPaginas = Math.max(1, Math.ceil(total / porPagina));
  if (totalPaginas <= 1) return null;

  const paginaActual = Math.min(Math.max(1, pagina), totalPaginas);
  const inicio = (paginaActual - 1) * porPagina + 1;
  const fin = Math.min(total, paginaActual * porPagina);

  return (
    <nav
      aria-label="Paginación de registros"
      className="flex shrink-0 flex-wrap items-center justify-between gap-2 border-t border-border bg-card px-4 py-2.5 text-xs text-muted-foreground"
    >
      <p className="tabular-nums">
        Mostrando{" "}
        <span className="font-medium text-foreground">
          {formatEntero(inicio)}–{formatEntero(fin)}
        </span>{" "}
        de <span className="font-medium text-foreground">{formatEntero(total)}</span>
      </p>

      <div className="flex items-center gap-1.5">
        <Button
          type="button"
          variant="outline"
          size="sm"
          disabled={paginaActual <= 1}
          onClick={() => onPaginaChange(paginaActual - 1)}
        >
          <ChevronLeft data-icon="inline-start" aria-hidden="true" />
          <span>Anterior</span>
        </Button>

        <span className="px-2 font-medium text-foreground tabular-nums">
          {formatEntero(paginaActual)} / {formatEntero(totalPaginas)}
        </span>

        <Button
          type="button"
          variant="outline"
          size="sm"
          disabled={paginaActual >= totalPaginas}
          onClick={() => onPaginaChange(paginaActual + 1)}
        >
          <span>Siguiente</span>
          <ChevronRight data-icon="inline-end" aria-hidden="true" />
        </Button>
      </div>
    </nav>
  );
}

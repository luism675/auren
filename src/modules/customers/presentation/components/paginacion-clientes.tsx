"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import { CLIENTES_POR_PAGINA } from "../lib/clientes-context";
import { formatEntero } from "../lib/formato-clientes";
import { useClientesContext } from "./clientes-provider";
import { ActionButton } from "./ui-primitivos-clientes";

export function PaginacionClientes() {
  const { state, actions } = useClientesContext();
  const total = state.clientes.length;

  if (total === 0) return null;

  const inicio = (state.pagina - 1) * CLIENTES_POR_PAGINA + 1;
  const fin = Math.min(state.pagina * CLIENTES_POR_PAGINA, total);

  return (
    <div className="flex shrink-0 flex-col gap-2 border-t border-border bg-card px-4 py-3 text-xs text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
      <p className="tabular-nums">
        Mostrando{" "}
        <span className="font-medium text-foreground">
          {formatEntero(inicio)}-{formatEntero(fin)}
        </span>{" "}
        de{" "}
        <span className="font-medium text-foreground">
          {formatEntero(total)}
        </span>{" "}
        {total === 1 ? "cliente" : "clientes"}
      </p>

      {state.totalPaginas > 1 ? (
        <div className="flex items-center gap-2">
          <span className="tabular-nums">
            Página {state.pagina} de {state.totalPaginas}
          </span>
          <div className="flex items-center gap-1">
            <ActionButton
              type="button"
              variant="outline"
              size="sm"
              disabled={state.pagina <= 1}
              onClick={() => actions.setPagina(state.pagina - 1)}
              aria-label="Página anterior"
            >
              <ChevronLeft aria-hidden="true" />
              <span>Anterior</span>
            </ActionButton>
            <ActionButton
              type="button"
              variant="outline"
              size="sm"
              disabled={state.pagina >= state.totalPaginas}
              onClick={() => actions.setPagina(state.pagina + 1)}
              aria-label="Página siguiente"
            >
              <span>Siguiente</span>
              <ChevronRight aria-hidden="true" />
            </ActionButton>
          </div>
        </div>
      ) : null}
    </div>
  );
}

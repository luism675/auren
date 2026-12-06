"use client";

import { RotateCcw, Search, X } from "lucide-react";
import { METODOS_PAGO, type MetodoPago } from "../../contracts";
import {
  contarEstadoCaja,
  FILTROS_ESTADO_CAJA,
  formatEntero,
} from "../lib/formato-contabilidad";
import { Select } from "@/shared/presentation/ui/select";
import { cn } from "@/shared/presentation/ui/utils";
import { etiquetaMetodoPago } from "./badge-estado-cobro";
import { useContabilidad } from "./contabilidad-provider";
import {
  ActionButton,
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from "./ui-primitivos-contabilidad";
import { ToggleGroup, ToggleGroupItem } from "./ui-toggle-contabilidad";

export function BarraFiltrosCaja() {
  const {
    state: { busqueda, estadoCaja, metodo, hayFiltros, resumen },
    actions: { setBusqueda, limpiarBusqueda, setEstadoCaja, setMetodo, limpiarFiltros },
    meta: { searchInputId, metodoSelectId },
  } = useContabilidad();

  return (
    <div role="search" className="flex shrink-0 flex-col gap-2.5">
      <div className="flex flex-col gap-2.5 lg:flex-row lg:items-center">
        <div className="min-w-0 flex-1">
          <label htmlFor={searchInputId} className="sr-only">
            Buscar movimientos de caja
          </label>
          <InputGroup>
            <InputGroupAddon align="inline-start">
              <Search aria-hidden="true" />
            </InputGroupAddon>
            <InputGroupInput
              id={searchInputId}
              type="text"
              inputMode="search"
              value={busqueda}
              onChange={(event) => setBusqueda(event.target.value)}
              placeholder="Buscar por #orden, cliente, servicio, factura o referencia..."
            />
            {busqueda ? (
              <InputGroupAddon>
                <ActionButton
                  type="button"
                  variant="ghost"
                  size="icon"
                  aria-label="Limpiar búsqueda"
                  onClick={limpiarBusqueda}
                  className="size-8 rounded-lg text-muted-foreground"
                >
                  <X aria-hidden="true" />
                </ActionButton>
              </InputGroupAddon>
            ) : null}
          </InputGroup>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <label htmlFor={metodoSelectId} className="sr-only">
            Filtrar por método de pago
          </label>
          <Select
            id={metodoSelectId}
            value={metodo}
            onChange={(event) => setMetodo(event.target.value as MetodoPago | "TODOS")}
            className="w-full sm:w-48"
          >
            <option value="TODOS">Todos los métodos</option>
            {METODOS_PAGO.map((item) => (
              <option key={item} value={item}>
                {etiquetaMetodoPago(item)}
              </option>
            ))}
          </Select>

          {hayFiltros ? (
            <ActionButton type="button" variant="ghost" size="sm" onClick={limpiarFiltros}>
              <RotateCcw data-icon="inline-start" aria-hidden="true" />
              <span>Limpiar</span>
            </ActionButton>
          ) : null}
        </div>
      </div>

      <ToggleGroup
        label="Filtrar por estado en caja"
        value={estadoCaja}
        onValueChange={setEstadoCaja}
        className="w-full sm:w-fit"
      >
        {FILTROS_ESTADO_CAJA.map((opcion) => {
          const cantidad = contarEstadoCaja(resumen, opcion.value);
          const activo = estadoCaja === opcion.value;
          return (
            <ToggleGroupItem key={opcion.value} value={opcion.value}>
              <span>{opcion.label}</span>
              {cantidad !== null ? (
                <span
                  className={cn(
                    "rounded-md px-1.5 py-0.5 text-[11px] leading-none tabular-nums",
                    activo
                      ? "bg-surface-subtle text-foreground"
                      : "bg-card/80 text-muted-foreground",
                  )}
                >
                  {formatEntero(cantidad)}
                </span>
              ) : null}
            </ToggleGroupItem>
          );
        })}
      </ToggleGroup>
    </div>
  );
}

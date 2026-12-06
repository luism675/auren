"use client";

import { RotateCcw, Search, X } from "lucide-react";
import { FILTROS_ESTADO_SERVICIO } from "../lib/formato-servicios";
import { useCatalogo } from "./catalogo-provider";
import {
  ActionButton,
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
  ToggleGroup,
  ToggleGroupItem,
} from "./ui-primitivos-servicios";

export function BarraFiltrosServicios() {
  const {
    state: { busqueda, estado, hayFiltros },
    actions: {
      setBusqueda,
      limpiarBusqueda,
      setEstado,
      limpiarFiltros,
    },
    meta: { searchInputId },
  } = useCatalogo();

  return (
    <div
      role="search"
      className="flex shrink-0 flex-col gap-2.5 lg:flex-row lg:flex-wrap lg:items-center"
    >
      <div className="min-w-0 flex-1 lg:min-w-64">
        <label htmlFor={searchInputId} className="sr-only">
          Buscar servicios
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
            placeholder="Buscar por nombre o descripción..."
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
        <ToggleGroup label="Filtrar por estado" value={estado} onValueChange={setEstado}>
          {FILTROS_ESTADO_SERVICIO.map((opcion) => (
            <ToggleGroupItem key={opcion.value} value={opcion.value}>
              {opcion.label}
            </ToggleGroupItem>
          ))}
        </ToggleGroup>

        {hayFiltros ? (
          <ActionButton type="button" variant="ghost" size="sm" onClick={limpiarFiltros}>
            <RotateCcw data-icon="inline-start" aria-hidden="true" />
            <span>Limpiar</span>
          </ActionButton>
        ) : null}
      </div>
    </div>
  );
}

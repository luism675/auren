"use client";

import { RotateCcw, Search, X } from "lucide-react";
import {
  ESTADOS_REFERIDOS_FILTRO,
  FILTROS_VALORACIONES,
  SEARCH_META_RETENCION,
  VENTANAS_POR_VENCER,
} from "../lib/formato-retencion";
import { useRetencion } from "./retencion-provider";
import {
  ActionButton,
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from "./ui-primitivos-retencion";
import { ToggleGroup, ToggleGroupItem } from "./ui-tabs-retencion";

export function BarraFiltrosRetencion() {
  const {
    state: { tab, busqueda, ventana, filtroValoracion, estadoReferido, hayFiltros },
    actions: {
      setBusqueda,
      limpiarBusqueda,
      setVentana,
      setFiltroValoracion,
      setEstadoReferido,
      limpiarFiltros,
    },
    meta: { searchInputId },
  } = useRetencion();

  const searchMeta = SEARCH_META_RETENCION[tab];

  return (
    <div
      role="search"
      className="flex shrink-0 flex-col gap-2.5 xl:flex-row xl:flex-wrap xl:items-center"
    >
      <div className="min-w-0 flex-1 xl:min-w-72">
        <label htmlFor={searchInputId} className="sr-only">
          {searchMeta.label}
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
            placeholder={searchMeta.placeholder}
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
        {tab === "por-vencer" ? (
          <ToggleGroup
            label="Filtrar por ventana de refuerzo"
            value={ventana}
            onValueChange={setVentana}
          >
            {VENTANAS_POR_VENCER.map((opcion) => (
              <ToggleGroupItem key={opcion.value} value={opcion.value}>
                {opcion.label}
              </ToggleGroupItem>
            ))}
          </ToggleGroup>
        ) : tab === "valoraciones" ? (
          <ToggleGroup
            label="Filtrar valoraciones"
            value={filtroValoracion}
            onValueChange={setFiltroValoracion}
          >
            {FILTROS_VALORACIONES.map((opcion) => (
              <ToggleGroupItem key={opcion.value} value={opcion.value}>
                {opcion.label}
              </ToggleGroupItem>
            ))}
          </ToggleGroup>
        ) : (
          <ToggleGroup
            label="Filtrar referidos por estado"
            value={estadoReferido}
            onValueChange={setEstadoReferido}
          >
            {ESTADOS_REFERIDOS_FILTRO.map((opcion) => (
              <ToggleGroupItem key={opcion.value} value={opcion.value}>
                {opcion.label}
              </ToggleGroupItem>
            ))}
          </ToggleGroup>
        )}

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

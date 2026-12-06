"use client";

import { Check, Search, X } from "lucide-react";
import {
  FILTROS_TIPO_CLIENTE,
  type FiltroTipoCliente,
} from "../lib/formato-clientes";
import { useClientesContext } from "./clientes-provider";
import { FiltroUbicacionClientes } from "./filtro-ubicacion-clientes";
import {
  ActionButton,
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from "./ui-primitivos-clientes";
import { ToggleGroup, ToggleGroupItem } from "./ui-toggle-clientes";

export function BarraFiltrosClientes() {
  const { state, actions } = useClientesContext();

  return (
    <div className="flex shrink-0 flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
      <div className="flex flex-1 flex-col gap-2 sm:flex-row sm:items-center">
        <InputGroup className="w-full sm:max-w-sm">
          <InputGroupAddon align="inline-start">
            <Search aria-hidden="true" />
          </InputGroupAddon>
          <InputGroupInput
            type="search"
            value={state.busqueda}
            onChange={(event) => actions.setBusqueda(event.target.value)}
            placeholder="Buscar por nombre, documento, teléfono o dirección"
            aria-label="Buscar clientes"
          />
          {state.busqueda ? (
            <InputGroupAddon align="inline-end">
              <ActionButton
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => actions.setBusqueda("")}
                aria-label="Limpiar búsqueda"
                className="size-7 p-0 text-muted-foreground hover:text-foreground"
              >
                <X aria-hidden="true" />
              </ActionButton>
            </InputGroupAddon>
          ) : null}
        </InputGroup>

        <FiltroUbicacionClientes
          municipios={state.ubicaciones.municipios}
          barrios={state.ubicaciones.barrios}
          valor={state.ubicacion}
          onChange={actions.setUbicacion}
        />
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <ToggleGroup
          value={state.tipo}
          onValueChange={(val) => actions.setTipo(val as FiltroTipoCliente)}
          aria-label="Filtrar por tipo de cliente"
        >
          {FILTROS_TIPO_CLIENTE.map((opcion) => (
            <ToggleGroupItem key={opcion.valor} value={opcion.valor}>
              {opcion.etiqueta}
            </ToggleGroupItem>
          ))}
        </ToggleGroup>

        <ActionButton
          type="button"
          variant={state.soloConsentimiento ? "secondary" : "outline"}
          size="sm"
          aria-pressed={state.soloConsentimiento}
          onClick={actions.toggleSoloConsentimiento}
        >
          {state.soloConsentimiento ? (
            <Check data-icon="inline-start" aria-hidden="true" />
          ) : null}
          <span>Solo con consentimiento</span>
        </ActionButton>

        {state.hayFiltrosActivos ? (
          <ActionButton
            type="button"
            variant="ghost"
            size="sm"
            onClick={actions.limpiarFiltros}
          >
            <X data-icon="inline-start" aria-hidden="true" />
            <span>Limpiar</span>
          </ActionButton>
        ) : null}
      </div>
    </div>
  );
}

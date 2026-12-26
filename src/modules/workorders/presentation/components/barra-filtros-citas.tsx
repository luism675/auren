"use client";

import { useId } from "react";
import { Search, UserRound, X } from "lucide-react";
import { Select } from "@/shared/presentation/ui/select";
import { cn } from "@/shared/presentation/ui/utils";
import { FILTROS_ESTADO } from "../lib/citas-context";
import { useCitas } from "./citas-provider";
import {
  ActionButton,
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from "./ui-primitivos-citas";

export function BarraFiltrosCitas() {
  const searchInputId = useId();
  const tecnicoSelectId = useId();
  const {
    state: { busqueda, estado, tecnicoId, tecnicos, hayFiltros, solicitadasPorCliente, resumen },
    actions: { setBusqueda, setEstado, setTecnicoId, toggleSolicitadasPorCliente, limpiarFiltros },
  } = useCitas();

  return (
    <section
      aria-label="Filtros de citas"
      className="flex shrink-0 flex-col gap-3"
    >
      <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center">
        <InputGroup className="flex-1">
          <InputGroupAddon align="inline-start">
            <Search aria-hidden="true" />
          </InputGroupAddon>
          <label htmlFor={searchInputId} className="sr-only">
            Buscar citas
          </label>
          <InputGroupInput
            id={searchInputId}
            type="search"
            value={busqueda}
            onChange={(event) => setBusqueda(event.target.value)}
            placeholder="Buscar por #número, cliente, dirección o servicio..."
          />
          {busqueda ? (
            <InputGroupAddon align="inline-end">
              <ActionButton
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => setBusqueda("")}
                aria-label="Limpiar búsqueda"
                className="size-7 p-0 text-muted-foreground hover:text-foreground"
              >
                <X aria-hidden="true" />
              </ActionButton>
            </InputGroupAddon>
          ) : null}
        </InputGroup>

        <div className="w-full sm:w-56">
          <label htmlFor={tecnicoSelectId} className="sr-only">
            Filtrar por técnico
          </label>
          <Select
            id={tecnicoSelectId}
            value={tecnicoId}
            onChange={(event) => setTecnicoId(event.target.value)}
          >
            <option value="">Todos los técnicos</option>
            <option value="SIN_ASIGNAR">Sin asignar</option>
            {tecnicos.map((tecnico) => (
              <option key={tecnico.id} value={tecnico.id}>
                {`${tecnico.nombre} ${tecnico.apellido}`.trim()}
              </option>
            ))}
          </Select>
        </div>

        {hayFiltros ? (
          <ActionButton
            type="button"
            variant="ghost"
            size="sm"
            onClick={limpiarFiltros}
            className="self-start sm:self-auto"
          >
            <X data-icon="inline-start" aria-hidden="true" />
            <span>Limpiar</span>
          </ActionButton>
        ) : null}
      </div>

      <div
        role="group"
        aria-label="Filtrar por origen y estado"
        className="flex flex-wrap items-center gap-1.5"
      >
        <button
          type="button"
          aria-pressed={solicitadasPorCliente}
          onClick={toggleSolicitadasPorCliente}
          className={cn(
            "inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-full border px-3 text-xs font-medium",
            "transition-[background-color,border-color,color,transform] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)]",
            "active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
            solicitadasPorCliente
              ? "border-primary bg-primary text-primary-foreground"
              : "border-info/30 bg-info-soft text-info hover:border-info/60",
          )}
        >
          <UserRound className="size-3.5 shrink-0" aria-hidden="true" />
          <span>Pedidas por clientes</span>
          {resumen?.solicitudesClientes ? (
            <span className="tabular-nums">
              {resumen.solicitudesClientes}
              <span className="sr-only"> por confirmar</span>
            </span>
          ) : null}
        </button>
        <span className="mx-1 h-5 w-px bg-border" aria-hidden="true" />
        {FILTROS_ESTADO.map((opcion) => {
          const activo = estado === opcion.value;
          return (
            <button
              key={opcion.value}
              type="button"
              aria-pressed={activo}
              onClick={() => setEstado(opcion.value)}
              className={cn(
                "inline-flex h-8 cursor-pointer items-center rounded-full border px-3 text-xs font-medium",
                "transition-[background-color,border-color,color,transform] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)]",
                "active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                activo
                  ? "border-primary bg-primary text-primary-foreground"
                  : "border-border bg-card text-muted-foreground hover:bg-surface-subtle hover:text-foreground",
              )}
            >
              {opcion.label}
            </button>
          );
        })}
      </div>
    </section>
  );
}

"use client";

import { RotateCcw, Search, X } from "lucide-react";
import { ROLES } from "../../contracts";
import { Select } from "@/shared/presentation/ui/select";
import {
  useEmpleados,
  type FiltroEstadoEmpleado,
  type FiltroRolEmpleado,
} from "./empleados-provider";
import {
  ActionButton,
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
  ToggleGroup,
  ToggleGroupItem,
} from "./ui-primitivos-empleados";

const ROL_FILTER_LABELS = {
  ADMIN: "Administradores",
  ASESOR: "Asesores",
  TECNICO: "Operarios",
} as const;

const OPCIONES_ESTADO: ReadonlyArray<{ value: FiltroEstadoEmpleado; label: string }> = [
  { value: "TODOS", label: "Todos" },
  { value: "ACTIVOS", label: "Activos" },
  { value: "INACTIVOS", label: "Inactivos" },
];

export function BarraFiltrosEmpleados() {
  const {
    state: { busqueda, rol, estado, hayFiltros },
    actions: { setBusqueda, limpiarBusqueda, setRol, setEstado, limpiarFiltros },
    meta: { searchInputId, rolSelectId },
  } = useEmpleados();

  return (
    <div
      role="search"
      className="flex shrink-0 flex-col gap-2.5 lg:flex-row lg:flex-wrap lg:items-center"
    >
      <div className="min-w-0 flex-1 lg:min-w-64">
        <label htmlFor={searchInputId} className="sr-only">
          Buscar empleados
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
            placeholder="Buscar por nombre, apellido, correo o teléfono..."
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
        <label htmlFor={rolSelectId} className="sr-only">
          Filtrar por rol
        </label>
        <Select
          id={rolSelectId}
          value={rol}
          onChange={(event) => setRol(event.target.value as FiltroRolEmpleado)}
          className="w-full sm:w-44"
        >
          <option value="TODOS">Todos los roles</option>
          {ROLES.map((item) => (
            <option key={item} value={item}>
              {ROL_FILTER_LABELS[item]}
            </option>
          ))}
        </Select>

        <ToggleGroup label="Filtrar por estado" value={estado} onValueChange={setEstado}>
          {OPCIONES_ESTADO.map((opcion) => (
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

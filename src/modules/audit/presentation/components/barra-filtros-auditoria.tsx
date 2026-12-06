"use client";

import { useId } from "react";
import { RotateCcw, Search, X } from "lucide-react";
import {
  ACCIONES_AUDITORIA,
  MODULOS_AUDITORIA,
  type AccionAuditoria,
  type ModuloAuditoria,
} from "../../contracts";
import { ROLES, type Rol } from "@/shared/application/actor";
import { Button } from "@/shared/presentation/ui/button";
import { Input } from "@/shared/presentation/ui/input";
import { Select } from "@/shared/presentation/ui/select";
import { cn } from "@/shared/presentation/ui/utils";
import { etiquetaAccion, etiquetaModulo } from "./badge-accion-auditoria";

const ROL_LABELS: Record<Rol, string> = {
  ADMIN: "Administrador",
  ASESOR: "Asesor",
  TECNICO: "Operario",
};

interface FiltrosBaseProps {
  busqueda: string;
  placeholder: string;
  searchLabel: string;
  onBusquedaChange: (value: string) => void;
  onLimpiarBusqueda: () => void;
  rol: Rol | "TODOS";
  onRolChange: (value: Rol | "TODOS") => void;
  hayFiltros: boolean;
  onLimpiarTodo: () => void;
  children: React.ReactNode;
}

function BarraFiltrosBase({
  busqueda,
  placeholder,
  searchLabel,
  onBusquedaChange,
  onLimpiarBusqueda,
  rol,
  onRolChange,
  hayFiltros,
  onLimpiarTodo,
  children,
}: FiltrosBaseProps) {
  const searchId = useId();
  const rolSelectId = useId();

  return (
    <div
      role="search"
      className="flex shrink-0 flex-col gap-2.5 lg:flex-row lg:flex-wrap lg:items-center"
    >
      <div className="relative min-w-0 flex-1 lg:min-w-64">
        <label htmlFor={searchId} className="sr-only">
          {searchLabel}
        </label>
        <Search
          className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground"
          aria-hidden="true"
        />
        <Input
          id={searchId}
          type="text"
          inputMode="search"
          value={busqueda}
          onChange={(e) => onBusquedaChange(e.target.value)}
          placeholder={placeholder}
          className={cn("pl-10", busqueda ? "pr-9" : "")}
        />
        {busqueda ? (
          <button
            type="button"
            aria-label="Limpiar búsqueda"
            onClick={onLimpiarBusqueda}
            className="absolute top-1/2 right-2.5 -translate-y-1/2 cursor-pointer rounded-lg p-1 text-muted-foreground transition-colors duration-150 hover:bg-surface-subtle hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <X className="size-3.5" aria-hidden="true" />
          </button>
        ) : null}
      </div>

      <div className="flex flex-wrap items-center gap-2.5">
        <label htmlFor={rolSelectId} className="sr-only">
          Filtrar por rol
        </label>
        <Select
          id={rolSelectId}
          value={rol}
          onChange={(e) => onRolChange(e.target.value as Rol | "TODOS")}
          className="w-full sm:w-44"
        >
          <option value="TODOS">Todos los roles</option>
          {ROLES.map((r) => (
            <option key={r} value={r}>
              {ROL_LABELS[r]}
            </option>
          ))}
        </Select>

        {children}

        {hayFiltros ? (
          <Button type="button" variant="ghost" size="sm" onClick={onLimpiarTodo}>
            <RotateCcw data-icon="inline-start" aria-hidden="true" />
            <span>Limpiar</span>
          </Button>
        ) : null}
      </div>
    </div>
  );
}

export function BarraFiltrosLogs({
  busqueda,
  onBusquedaChange,
  onLimpiarBusqueda,
  rol,
  onRolChange,
  modulo,
  onModuloChange,
  accion,
  onAccionChange,
  hayFiltros,
  onLimpiarTodo,
}: Omit<FiltrosBaseProps, "placeholder" | "searchLabel" | "children"> & {
  modulo: ModuloAuditoria | "TODOS";
  onModuloChange: (value: ModuloAuditoria | "TODOS") => void;
  accion: AccionAuditoria | "TODOS";
  onAccionChange: (value: AccionAuditoria | "TODOS") => void;
}) {
  const moduloSelectId = useId();
  const accionSelectId = useId();

  return (
    <BarraFiltrosBase
      busqueda={busqueda}
      placeholder="Buscar por usuario, entidad o resumen..."
      searchLabel="Buscar eventos de auditoría"
      onBusquedaChange={onBusquedaChange}
      onLimpiarBusqueda={onLimpiarBusqueda}
      rol={rol}
      onRolChange={onRolChange}
      hayFiltros={hayFiltros}
      onLimpiarTodo={onLimpiarTodo}
    >
      <label htmlFor={moduloSelectId} className="sr-only">
        Filtrar por módulo
      </label>
      <Select
        id={moduloSelectId}
        value={modulo}
        onChange={(e) => onModuloChange(e.target.value as ModuloAuditoria | "TODOS")}
        className="w-full sm:w-44"
      >
        <option value="TODOS">Todos los módulos</option>
        {MODULOS_AUDITORIA.map((mod) => (
          <option key={mod} value={mod}>
            {etiquetaModulo(mod)}
          </option>
        ))}
      </Select>

      <label htmlFor={accionSelectId} className="sr-only">
        Filtrar por acción
      </label>
      <Select
        id={accionSelectId}
        value={accion}
        onChange={(e) => onAccionChange(e.target.value as AccionAuditoria | "TODOS")}
        className="w-full sm:w-40"
      >
        <option value="TODOS">Todas las acciones</option>
        {ACCIONES_AUDITORIA.map((acc) => (
          <option key={acc} value={acc}>
            {etiquetaAccion(acc)}
          </option>
        ))}
      </Select>
    </BarraFiltrosBase>
  );
}

export function BarraFiltrosSesiones({
  busqueda,
  onBusquedaChange,
  onLimpiarBusqueda,
  rol,
  onRolChange,
  soloActivas,
  onToggleSoloActivas,
  hayFiltros,
  onLimpiarTodo,
}: Omit<FiltrosBaseProps, "placeholder" | "searchLabel" | "children"> & {
  soloActivas: boolean;
  onToggleSoloActivas: () => void;
}) {
  return (
    <BarraFiltrosBase
      busqueda={busqueda}
      placeholder="Buscar por usuario, correo, dispositivo o IP..."
      searchLabel="Buscar sesiones de usuario"
      onBusquedaChange={onBusquedaChange}
      onLimpiarBusqueda={onLimpiarBusqueda}
      rol={rol}
      onRolChange={onRolChange}
      hayFiltros={hayFiltros}
      onLimpiarTodo={onLimpiarTodo}
    >
      <Button
        type="button"
        variant={soloActivas ? "primary" : "outline"}
        aria-pressed={soloActivas}
        onClick={onToggleSoloActivas}
        className="w-full sm:w-auto"
      >
        <span
          className={cn(
            "size-2 shrink-0 rounded-full",
            soloActivas ? "bg-success-soft" : "bg-muted-foreground",
          )}
          aria-hidden="true"
        />
        <span>Solo en línea</span>
      </Button>
    </BarraFiltrosBase>
  );
}

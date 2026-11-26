"use client";

import { useId } from "react";
import { Search, X } from "lucide-react";
import {
  ACCIONES_AUDITORIA,
  MODULOS_AUDITORIA,
  type AccionAuditoria,
  type ModuloAuditoria,
} from "../../contracts";
import { ROLES, type Rol } from "@/shared/application/actor";
import { GrupoPills } from "@/shared/presentation/ui/grupo-pills";
import { Input } from "@/shared/presentation/ui/input";
import { Select } from "@/shared/presentation/ui/select";
import { cn } from "@/shared/presentation/ui/utils";
import { etiquetaAccion, etiquetaModulo } from "./badge-accion-auditoria";

const ROL_LABELS: Record<Rol, string> = {
  ADMIN: "Administrador",
  ASESOR: "Asesor",
  TECNICO: "Operario",
};

const FILTROS_ACCION: ReadonlyArray<{ value: AccionAuditoria | "TODOS"; label: string }> = [
  { value: "TODOS", label: "Todos" },
  ...ACCIONES_AUDITORIA.filter(
    (a) => a !== "LOGIN" && a !== "LOGOUT" && a !== "ESTADO",
  ).map((accion) => ({
    value: accion,
    label: etiquetaAccion(accion),
  })),
];

interface BarraFiltrosAuditoriaProps {
  tab: "logs" | "sesiones";
  busqueda: string;
  onBusquedaChange: (value: string) => void;
  onLimpiarBusqueda: () => void;
  rol: Rol | "TODOS";
  onRolChange: (value: Rol | "TODOS") => void;
  modulo: ModuloAuditoria | "TODOS";
  onModuloChange: (value: ModuloAuditoria | "TODOS") => void;
  accion: AccionAuditoria | "TODOS";
  onAccionChange: (value: AccionAuditoria | "TODOS") => void;
  soloActivas: boolean;
  onToggleSoloActivas: () => void;
}

export function BarraFiltrosAuditoria({
  tab,
  busqueda,
  onBusquedaChange,
  onLimpiarBusqueda,
  rol,
  onRolChange,
  modulo,
  onModuloChange,
  accion,
  onAccionChange,
  soloActivas,
  onToggleSoloActivas,
}: BarraFiltrosAuditoriaProps) {
  const searchId = useId();
  const rolSelectId = useId();
  const moduloSelectId = useId();

  return (
    <div className="flex shrink-0 flex-col gap-2.5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <label htmlFor={searchId} className="sr-only">
            {tab === "logs" ? "Buscar eventos de auditoría" : "Buscar sesiones de usuario"}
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
            placeholder={
              tab === "logs"
                ? "Buscar por usuario, entidad o resumen..."
                : "Buscar por usuario, correo, dispositivo o IP..."
            }
            className={cn("pl-10", busqueda ? "pr-9" : "")}
          />
          {busqueda ? (
            <button
              type="button"
              aria-label="Limpiar búsqueda"
              onClick={onLimpiarBusqueda}
              className="absolute top-1/2 right-2.5 -translate-y-1/2 cursor-pointer rounded-lg p-1 text-muted-foreground transition-[opacity,transform,background-color,color] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] starting:scale-95 starting:opacity-0 motion-reduce:starting:scale-100 active:scale-[0.97] [@media(hover:hover)_and_(pointer:fine)]:hover:bg-surface-subtle [@media(hover:hover)_and_(pointer:fine)]:hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <X className="size-3.5" aria-hidden="true" />
            </button>
          ) : null}
        </div>

        <div className="w-full sm:w-48">
          <label htmlFor={rolSelectId} className="sr-only">
            Filtrar por rol
          </label>
          <Select
            id={rolSelectId}
            value={rol}
            onChange={(e) => onRolChange(e.target.value as Rol | "TODOS")}
          >
            <option value="TODOS">Todos los roles</option>
            {ROLES.map((r) => (
              <option key={r} value={r}>
                {ROL_LABELS[r]}
              </option>
            ))}
          </Select>
        </div>

        {tab === "logs" ? (
          <div className="w-full sm:w-48">
            <label htmlFor={moduloSelectId} className="sr-only">
              Filtrar por módulo
            </label>
            <Select
              id={moduloSelectId}
              value={modulo}
              onChange={(e) => onModuloChange(e.target.value as ModuloAuditoria | "TODOS")}
            >
              <option value="TODOS">Todos los módulos</option>
              {MODULOS_AUDITORIA.map((mod) => (
                <option key={mod} value={mod}>
                  {etiquetaModulo(mod)}
                </option>
              ))}
            </Select>
          </div>
        ) : (
          <button
            type="button"
            aria-pressed={soloActivas}
            onClick={onToggleSoloActivas}
            className={cn(
              "inline-flex h-10 cursor-pointer items-center justify-center gap-2 rounded-xl border px-3.5 text-sm font-medium whitespace-nowrap",
              "transition-[background-color,border-color,color,transform] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)]",
              "active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
              soloActivas
                ? "border-success/30 bg-success-soft text-success"
                : "border-input bg-card text-foreground [@media(hover:hover)_and_(pointer:fine)]:hover:bg-surface-subtle",
            )}
          >
            <span
              className={cn(
                "size-2 rounded-full transition-colors duration-150 ease-[cubic-bezier(0.23,1,0.32,1)]",
                soloActivas ? "bg-success" : "bg-muted-foreground",
              )}
              aria-hidden="true"
            />
            <span>Solo en línea</span>
          </button>
        )}
      </div>

      {tab === "logs" ? (
        <div>
          <GrupoPills
            label="Filtrar por acción"
            opciones={FILTROS_ACCION}
            valor={accion}
            onChange={onAccionChange}
          />
        </div>
      ) : null}
    </div>
  );
}

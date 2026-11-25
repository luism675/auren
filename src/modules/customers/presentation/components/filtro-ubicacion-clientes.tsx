"use client";

import { useEffect, useRef, useState } from "react";
import { ChevronDown, MapPin, Search, X } from "lucide-react";
import type { UbicacionBarrioConteo, UbicacionMunicipioConteo } from "../../contracts";
import { Input } from "@/shared/presentation/ui/input";
import { cn } from "@/shared/presentation/ui/utils";
import {
  construirOpcionesFiltro,
  GrupoOpciones,
  type FiltroUbicacionValor,
  type OpcionFiltro,
} from "./lista-ubicaciones-filtro";

export type { FiltroUbicacionValor };

interface FiltroUbicacionClientesProps {
  valor: FiltroUbicacionValor;
  onChange: (valor: FiltroUbicacionValor) => void;
  municipios: readonly UbicacionMunicipioConteo[];
  barrios: readonly UbicacionBarrioConteo[];
}

/** Combobox para filtrar el directorio de clientes por municipio y/o barrio con conteos reales. */
export function FiltroUbicacionClientes({
  valor,
  onChange,
  municipios,
  barrios,
}: FiltroUbicacionClientesProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const searchRef = useRef<HTMLInputElement>(null);
  const [abierto, setAbierto] = useState(false);
  const [busqueda, setBusqueda] = useState("");
  const [activoIdx, setActivoIdx] = useState(0);

  const activo = Boolean(valor.municipio || valor.barrio);
  const { q, opcionesTodas, opcionesMun, opcionesBar, todas } = construirOpcionesFiltro({
    valor,
    busqueda,
    municipios,
    barrios,
  });

  useEffect(() => {
    if (abierto) searchRef.current?.focus();
  }, [abierto]);

  useEffect(() => {
    function onClickOutside(event: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setAbierto(false);
      }
    }
    document.addEventListener("mousedown", onClickOutside);
    return () => document.removeEventListener("mousedown", onClickOutside);
  }, []);

  function seleccionar(opcion: OpcionFiltro) {
    if (opcion.tipo === "todas") onChange({});
    else if (opcion.tipo === "municipio") onChange({ municipio: opcion.municipio });
    else onChange({ municipio: opcion.municipio, barrio: opcion.barrio });
    setAbierto(false);
    setBusqueda("");
    setActivoIdx(0);
  }

  function onSearchKeyDown(event: React.KeyboardEvent<HTMLInputElement>) {
    if (event.key === "Escape") {
      event.preventDefault();
      setAbierto(false);
    } else if (event.key === "ArrowDown") {
      event.preventDefault();
      setActivoIdx((prev) => (todas.length ? (prev + 1) % todas.length : 0));
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      setActivoIdx((prev) => (todas.length ? (prev - 1 + todas.length) % todas.length : 0));
    } else if (event.key === "Enter" && todas[activoIdx]) {
      event.preventDefault();
      seleccionar(todas[activoIdx]);
    }
  }

  const etiquetaBoton = valor.barrio
    ? valor.municipio
      ? `${valor.barrio} · ${valor.municipio}`
      : valor.barrio
    : valor.municipio || "Municipio o barrio";

  return (
    <div ref={containerRef} className="relative w-full shrink-0 sm:w-64">
      <div className="relative">
        <button
          type="button"
          aria-haspopup="listbox"
          aria-expanded={abierto}
          aria-label="Filtrar por municipio o barrio"
          onClick={() => {
            setAbierto((prev) => !prev);
            setActivoIdx(0);
          }}
          className={cn(
            "flex h-10 w-full cursor-pointer items-center gap-2 rounded-xl border bg-card px-3 text-left text-xs font-medium shadow-xs",
            "transition-[border-color,box-shadow,background-color,transform] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] active:scale-[0.99]",
            "[@media(hover:hover)_and_(pointer:fine)]:hover:bg-surface-subtle/50 focus-visible:border-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
            activo
              ? "border-primary/60 pr-14 text-foreground"
              : "border-border pr-8 text-muted-foreground",
          )}
        >
          <MapPin
            className={cn(
              "h-3.5 w-3.5 shrink-0",
              activo ? "text-primary" : "text-muted-foreground",
            )}
            aria-hidden="true"
          />
          <span className="truncate">{etiquetaBoton}</span>
        </button>

        {activo ? (
          <button
            type="button"
            aria-label="Limpiar filtro de ubicación"
            onClick={() => {
              onChange({});
              setBusqueda("");
            }}
            className="absolute top-1/2 right-7 -translate-y-1/2 cursor-pointer rounded-md p-1 text-muted-foreground transition-[opacity,transform,background-color,color] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] starting:scale-95 starting:opacity-0 motion-reduce:starting:scale-100 active:scale-[0.97] [@media(hover:hover)_and_(pointer:fine)]:hover:bg-surface-subtle [@media(hover:hover)_and_(pointer:fine)]:hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <X className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        ) : null}

        <ChevronDown
          className={cn(
            "pointer-events-none absolute top-1/2 right-2.5 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground transition-transform duration-150 ease-[cubic-bezier(0.23,1,0.32,1)]",
            abierto && "rotate-180",
          )}
          aria-hidden="true"
        />
      </div>

      {abierto ? (
        <div
          className={cn(
            "absolute top-full left-0 z-30 mt-1.5 w-full min-w-[280px] origin-top rounded-2xl border border-border bg-popover p-2 shadow-popover sm:w-80",
            "transition-[transform,opacity] duration-200 ease-[cubic-bezier(0.23,1,0.32,1)]",
            "starting:scale-[0.96] starting:opacity-0 motion-reduce:starting:scale-100",
          )}
        >
          <div className="relative mb-2">
            <Search
              className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground"
              aria-hidden="true"
            />
            <Input
              ref={searchRef}
              value={busqueda}
              onChange={(e) => {
                setBusqueda(e.target.value);
                setActivoIdx(0);
              }}
              onKeyDown={onSearchKeyDown}
              placeholder="Buscar municipio o barrio..."
              className="h-9 pl-8.5 text-xs"
            />
          </div>

          <div
            role="listbox"
            aria-label="Ubicaciones registradas"
            className="table-scroll max-h-72 space-y-1 overflow-y-auto pr-0.5"
          >
            {todas.length === 0 ? (
              <p className="px-3 py-2 text-xs text-muted-foreground">
                No hay clientes registrados en esa ubicación.
              </p>
            ) : (
              <>
                {opcionesTodas[0] ? (
                  <button
                    type="button"
                    role="option"
                    aria-selected={false}
                    onMouseEnter={() => setActivoIdx(0)}
                    onClick={() => seleccionar(opcionesTodas[0]!)}
                    className={cn(
                      "flex w-full cursor-pointer items-center justify-between rounded-xl px-3 py-1.5 text-left text-xs font-medium text-primary transition-colors",
                      activoIdx === 0 ? "bg-surface-subtle" : "hover:bg-surface-subtle/60",
                    )}
                  >
                    <span>Todas las ubicaciones</span>
                  </button>
                ) : null}

                <GrupoOpciones
                  titulo="Municipios"
                  items={opcionesMun}
                  offset={opcionesTodas.length}
                  activoIdx={activoIdx}
                  onHover={setActivoIdx}
                  onSelect={seleccionar}
                />
                <GrupoOpciones
                  titulo={
                    !q && valor.municipio
                      ? `Barrios de ${valor.municipio}`
                      : "Barrios y corregimientos"
                  }
                  items={opcionesBar}
                  offset={opcionesTodas.length + opcionesMun.length}
                  activoIdx={activoIdx}
                  onHover={setActivoIdx}
                  onSelect={seleccionar}
                />
              </>
            )}
          </div>
        </div>
      ) : null}
    </div>
  );
}

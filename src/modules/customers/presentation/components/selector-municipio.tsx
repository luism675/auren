"use client";

import { useEffect, useRef, useState } from "react";
import { useController, useFormContext } from "react-hook-form";
import { Check, ChevronDown, MapPin, Search } from "lucide-react";
import {
  CORREGIMIENTOS_COLOMBIA,
  MUNICIPIOS_COLOMBIA,
  normalizarClaveTexto,
} from "../../domain/colombia-locations";
import { Input } from "@/shared/presentation/ui/input";
import { cn } from "@/shared/presentation/ui/utils";

const MAX_RESULTADOS = 60;

type OpcionUbicacion =
  | {
      key: string;
      tipo: "municipio";
      etiqueta: string;
      detalle: string;
      municipio: string;
    }
  | {
      key: string;
      tipo: "corregimiento";
      etiqueta: string;
      detalle: string;
      municipio: string;
      barrio: string;
    };

interface SelectorMunicipioProps {
  id: string;
  name: string;
  error?: string;
  onMunicipioCambio?: (municipio: string, barrioSugerido?: string) => void;
}

function coincideTexto(texto: string, q: string, qSinEspacios: string): boolean {
  const clave = normalizarClaveTexto(texto);
  if (clave.includes(q)) return true;
  return qSinEspacios.length >= 4 && clave.replace(/\s+/g, "").includes(qSinEspacios);
}

/** Combobox buscable (1.100+ municipios DANE y corregimientos clave con autocompletado). */
export function SelectorMunicipio({ id, name, error, onMunicipioCambio }: SelectorMunicipioProps) {
  const { control } = useFormContext();
  const { field } = useController({ control, name });
  const containerRef = useRef<HTMLDivElement>(null);
  const searchRef = useRef<HTMLInputElement>(null);
  const [abierto, setAbierto] = useState(false);
  const [busqueda, setBusqueda] = useState("");
  const [activoIdx, setActivoIdx] = useState(0);

  const valorActual = typeof field.value === "string" ? field.value : "";
  const q = normalizarClaveTexto(busqueda);
  const qSinEspacios = q.replace(/\s+/g, "");

  const todasOpciones: OpcionUbicacion[] = [
    ...(q
      ? MUNICIPIOS_COLOMBIA.filter(
          (m) =>
            coincideTexto(m.nombre, q, qSinEspacios) ||
            coincideTexto(m.departamento, q, qSinEspacios),
        )
      : MUNICIPIOS_COLOMBIA
    ).map((m) => ({
      key: `mun-${m.nombre}-${m.departamento}`,
      tipo: "municipio" as const,
      etiqueta: m.nombre,
      detalle: m.departamento,
      municipio: m.nombre,
    })),
    ...(q
      ? CORREGIMIENTOS_COLOMBIA.filter(
          (c) =>
            coincideTexto(c.nombre, q, qSinEspacios) ||
            coincideTexto(c.municipio, q, qSinEspacios) ||
            coincideTexto(c.departamento, q, qSinEspacios),
        ).map((c) => ({
          key: `corr-${c.municipio}-${c.nombre}`,
          tipo: "corregimiento" as const,
          etiqueta: c.nombre,
          detalle: `Corregimiento de ${c.municipio} · ${c.departamento}`,
          municipio: c.municipio,
          barrio: c.nombre,
        }))
      : []),
  ];

  const visibles = todasOpciones.slice(0, MAX_RESULTADOS);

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

  function seleccionar(opcion: OpcionUbicacion) {
    const cambioMunicipio = opcion.municipio !== valorActual;
    field.onChange(opcion.municipio);
    field.onBlur();
    setAbierto(false);
    setBusqueda("");
    setActivoIdx(0);
    if (opcion.tipo === "corregimiento") {
      onMunicipioCambio?.(opcion.municipio, opcion.barrio);
    } else if (cambioMunicipio) {
      onMunicipioCambio?.(opcion.municipio);
    }
  }

  function onSearchKeyDown(event: React.KeyboardEvent<HTMLInputElement>) {
    if (event.key === "Escape") {
      event.preventDefault();
      setAbierto(false);
      return;
    }
    if (event.key === "ArrowDown") {
      event.preventDefault();
      setActivoIdx((prev) => (visibles.length ? (prev + 1) % visibles.length : 0));
      return;
    }
    if (event.key === "ArrowUp") {
      event.preventDefault();
      setActivoIdx((prev) =>
        visibles.length ? (prev - 1 + visibles.length) % visibles.length : 0,
      );
      return;
    }
    if (event.key === "Enter" && visibles[activoIdx]) {
      event.preventDefault();
      seleccionar(visibles[activoIdx]);
    }
  }

  return (
    <div ref={containerRef} className="relative">
      <button
        id={id}
        type="button"
        aria-haspopup="listbox"
        aria-expanded={abierto}
        data-invalid={Boolean(error)}
        aria-describedby={error ? `${id}-error` : undefined}
        onClick={() => {
          setAbierto((prev) => !prev);
          setActivoIdx(0);
        }}
        className={cn(
          "flex h-10 w-full cursor-pointer items-center justify-between rounded-xl border bg-card px-3.5 py-2 text-left text-sm",
          "transition-[border-color,box-shadow] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)]",
          "focus-visible:border-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
          "disabled:cursor-not-allowed disabled:opacity-50",
          error ? "border-destructive focus-visible:ring-destructive" : "border-input",
        )}
      >
        <span className={cn("truncate", !valorActual && "text-muted-foreground")}>
          {valorActual || "Selecciona municipio o busca corregimiento..."}
        </span>
        <ChevronDown
          className={cn(
            "h-4 w-4 shrink-0 text-muted-foreground transition-transform duration-150",
            abierto && "rotate-180",
          )}
          aria-hidden="true"
        />
      </button>

      {abierto ? (
        <div
          className={cn(
            "absolute top-full left-0 z-30 mt-1.5 w-full origin-top rounded-2xl border border-border bg-popover p-2 shadow-popover",
            "transition-[transform,opacity] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)]",
            "starting:scale-[0.98] starting:opacity-0",
          )}
        >
          <div className="relative mb-2">
            <Search
              className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-muted-foreground"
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
              placeholder="Buscar municipio, corregimiento o depto..."
              className="h-9 pl-9 text-sm"
            />
          </div>

          <ul
            role="listbox"
            aria-label="Municipios y corregimientos de Colombia"
            className="table-scroll max-h-60 space-y-0.5 overflow-y-auto pr-0.5"
          >
            {visibles.length === 0 ? (
              <li className="px-3 py-2 text-xs text-muted-foreground">
                No encontramos ese municipio o corregimiento.
              </li>
            ) : (
              visibles.map((opcion, idx) => {
                const seleccionado =
                  opcion.tipo === "municipio" &&
                  normalizarClaveTexto(valorActual) === normalizarClaveTexto(opcion.municipio);
                const resaltado = idx === activoIdx;
                return (
                  <li key={opcion.key}>
                    <button
                      type="button"
                      role="option"
                      aria-selected={seleccionado}
                      onMouseEnter={() => setActivoIdx(idx)}
                      onClick={() => seleccionar(opcion)}
                      className={cn(
                        "flex w-full cursor-pointer items-center justify-between gap-2 rounded-xl px-3 py-2 text-left text-sm transition-colors",
                        resaltado ? "bg-surface-subtle" : "hover:bg-surface-subtle/60",
                        seleccionado && "font-medium text-primary",
                      )}
                    >
                      <span className="flex min-w-0 items-center gap-2">
                        <MapPin
                          className="h-3.5 w-3.5 shrink-0 text-muted-foreground"
                          aria-hidden="true"
                        />
                        <span className="truncate text-foreground">{opcion.etiqueta}</span>
                        <span className="truncate text-xs text-muted-foreground">
                          · {opcion.detalle}
                        </span>
                      </span>
                      {seleccionado ? <Check className="h-4 w-4 shrink-0 text-primary" /> : null}
                    </button>
                  </li>
                );
              })
            )}
          </ul>

          {todasOpciones.length > MAX_RESULTADOS ? (
            <p className="border-t border-border/60 px-2 pt-1.5 text-[11px] text-muted-foreground">
              Mostrando {MAX_RESULTADOS} de {todasOpciones.length} — escribe para filtrar más.
            </p>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}

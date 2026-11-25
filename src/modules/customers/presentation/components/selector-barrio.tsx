"use client";

import { useEffect, useRef, useState } from "react";
import { useController, useFormContext } from "react-hook-form";
import { Check, MapPin, Plus } from "lucide-react";
import {
  normalizarBarrio,
  normalizarClaveTexto,
  normalizarNombreLugar,
  obtenerBarriosSugeridos,
} from "../../domain/colombia-locations";
import { Input } from "@/shared/presentation/ui/input";
import { cn } from "@/shared/presentation/ui/utils";

interface SelectorBarrioProps {
  id: string;
  name: string;
  municipio: string;
  barriosExistentes: readonly string[];
  error?: string;
}

/** Combobox con sugerencias por municipio (catálogo + guardados en BD) y creación normalizada. */
export function SelectorBarrio({
  id,
  name,
  municipio,
  barriosExistentes,
  error,
}: SelectorBarrioProps) {
  const { control } = useFormContext();
  const { field } = useController({ control, name });
  const containerRef = useRef<HTMLDivElement>(null);
  const [abierto, setAbierto] = useState(false);
  const [activoIdx, setActivoIdx] = useState(0);

  const valor = typeof field.value === "string" ? field.value : "";
  const valorLimpio = valor.trim().replace(/\s+/g, " ");
  const claveActual = normalizarClaveTexto(valorLimpio);

  const sugerencias = obtenerBarriosSugeridos(municipio, barriosExistentes);
  const filtrados = claveActual
    ? sugerencias.filter((b) => normalizarClaveTexto(b).includes(claveActual))
    : sugerencias;

  const coincidenciaExacta = sugerencias.some((b) => normalizarClaveTexto(b) === claveActual);
  const opcionNueva =
    valorLimpio.length > 0 && !coincidenciaExacta ? normalizarNombreLugar(valorLimpio) : null;
  const totalOpciones = filtrados.length + (opcionNueva ? 1 : 0);

  useEffect(() => {
    function onClickOutside(event: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setAbierto(false);
      }
    }
    document.addEventListener("mousedown", onClickOutside);
    return () => document.removeEventListener("mousedown", onClickOutside);
  }, []);

  function seleccionar(barrio: string) {
    field.onChange(barrio);
    field.onBlur();
    setAbierto(false);
    setActivoIdx(0);
  }

  function handleBlur() {
    if (valorLimpio && municipio) {
      const normalizado = normalizarBarrio(valorLimpio, municipio, barriosExistentes);
      if (normalizado && normalizado !== valor) {
        field.onChange(normalizado);
      }
    }
    field.onBlur();
    setAbierto(false);
  }

  function onKeyDown(event: React.KeyboardEvent<HTMLInputElement>) {
    if (event.key === "Escape") {
      setAbierto(false);
      return;
    }
    if (!abierto || totalOpciones === 0) return;

    if (event.key === "ArrowDown") {
      event.preventDefault();
      setActivoIdx((prev) => (prev + 1) % totalOpciones);
      return;
    }
    if (event.key === "ArrowUp") {
      event.preventDefault();
      setActivoIdx((prev) => (prev - 1 + totalOpciones) % totalOpciones);
      return;
    }
    if (event.key === "Enter") {
      event.preventDefault();
      const elegido = activoIdx < filtrados.length ? filtrados[activoIdx] : opcionNueva;
      if (elegido) seleccionar(elegido);
    }
  }

  return (
    <div ref={containerRef} className="relative">
      <Input
        id={id}
        autoComplete="off"
        disabled={!municipio}
        value={valor}
        placeholder={
          municipio
            ? "Busca o escribe el barrio o corregimiento"
            : "Primero selecciona un municipio"
        }
        aria-invalid={Boolean(error)}
        aria-describedby={error ? `${id}-error` : undefined}
        aria-expanded={abierto}
        aria-autocomplete="list"
        onFocus={() => {
          if (municipio) {
            setAbierto(true);
            setActivoIdx(0);
          }
        }}
        onChange={(e) => {
          field.onChange(e.target.value);
          if (municipio) setAbierto(true);
          setActivoIdx(0);
        }}
        onBlur={handleBlur}
        onKeyDown={onKeyDown}
      />

      {abierto && municipio && totalOpciones > 0 ? (
        <div
          className={cn(
            "absolute top-full left-0 z-30 mt-1.5 w-full origin-top rounded-2xl border border-border bg-popover p-2 shadow-popover",
            "transition-[transform,opacity] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)]",
            "starting:scale-[0.98] starting:opacity-0",
          )}
        >
          <ul
            role="listbox"
            aria-label={`Barrios de ${municipio}`}
            className="table-scroll max-h-56 space-y-0.5 overflow-y-auto pr-0.5"
          >
            {filtrados.map((barrio, idx) => {
              const seleccionado = normalizarClaveTexto(barrio) === claveActual;
              const resaltado = idx === activoIdx;
              return (
                <li key={barrio}>
                  <button
                    type="button"
                    role="option"
                    aria-selected={seleccionado}
                    onMouseDown={(e) => e.preventDefault()}
                    onMouseEnter={() => setActivoIdx(idx)}
                    onClick={() => seleccionar(barrio)}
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
                      <span className="truncate text-foreground">{barrio}</span>
                    </span>
                    {seleccionado ? <Check className="h-4 w-4 shrink-0 text-primary" /> : null}
                  </button>
                </li>
              );
            })}

            {opcionNueva ? (
              <li>
                <button
                  type="button"
                  role="option"
                  aria-selected={false}
                  onMouseDown={(e) => e.preventDefault()}
                  onMouseEnter={() => setActivoIdx(filtrados.length)}
                  onClick={() => seleccionar(opcionNueva)}
                  className={cn(
                    "flex w-full cursor-pointer items-center gap-2 rounded-xl px-3 py-2 text-left text-sm text-primary transition-colors",
                    activoIdx === filtrados.length
                      ? "bg-surface-subtle"
                      : "hover:bg-surface-subtle/60",
                  )}
                >
                  <Plus className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  <span className="truncate">Usar &laquo;{opcionNueva}&raquo;</span>
                </button>
              </li>
            ) : null}
          </ul>
        </div>
      ) : null}
    </div>
  );
}

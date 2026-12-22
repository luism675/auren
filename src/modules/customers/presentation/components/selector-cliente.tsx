"use client";

import { useEffect, useId, useRef, useState } from "react";
import { Building2, Check, ChevronDown, Search, User, X } from "lucide-react";
import type { ClienteResumenDto } from "../../contracts";
import { useCliente, useClientes, useRecordarCliente } from "../hooks/use-clientes";
import { useValorDiferido } from "../hooks/use-valor-diferido";
import { ApiError } from "@/shared/presentation/api-client";
import { Input } from "@/shared/presentation/ui/input";
import { Skeleton } from "@/shared/presentation/ui/skeleton";
import { cn } from "@/shared/presentation/ui/utils";

const MAX_RESULTADOS = 20;

export interface SelectorClienteProps {
  value: string;
  onChange: (cliente: ClienteResumenDto | null) => void;
  error?: string;
  id?: string;
}

export function SelectorCliente({ value, onChange, error, id }: SelectorClienteProps) {
  const generatedId = useId();
  const controlId = id ?? generatedId;
  const containerRef = useRef<HTMLDivElement>(null);
  const [abierto, setAbierto] = useState(false);
  const [busqueda, setBusqueda] = useState("");

  const termino = useValorDiferido(busqueda.trim());
  const { data, isLoading, isFetching, isError, refetch } = useClientes(
    { q: termino || undefined, porPagina: MAX_RESULTADOS },
    { enabled: abierto },
  );
  const clientes = data?.items ?? [];
  const ocultos = (data?.total ?? 0) - clientes.length;

  const recordarCliente = useRecordarCliente();
  const elegido = useCliente(value);
  const seleccionado = value ? (elegido.data ?? null) : null;
  const falloElegido =
    elegido.isError && !(elegido.error instanceof ApiError && elegido.error.status === 404);

  useEffect(() => {
    function onClickOutside(event: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setAbierto(false);
      }
    }
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") setAbierto(false);
    }
    document.addEventListener("mousedown", onClickOutside);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("mousedown", onClickOutside);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, []);

  function nombreVisible(c: ClienteResumenDto): string {
    return c.tipo === "PERSONA" ? `${c.nombre} ${c.apellido ?? ""}`.trim() : c.nombre;
  }

  return (
    <div ref={containerRef} className="relative space-y-2">
      {seleccionado ? (
        <div
          className={cn(
            "flex items-center justify-between gap-3 rounded-xl border bg-surface-subtle/60 px-3.5 py-2.5",
            error ? "border-destructive" : "border-input",
          )}
        >
          <div className="flex min-w-0 items-center gap-2.5">
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-card text-primary shadow-xs">
              {seleccionado.tipo === "EMPRESA" ? (
                <Building2 className="h-4 w-4" />
              ) : (
                <User className="h-4 w-4" />
              )}
            </span>
            <div className="min-w-0">
              <p className="truncate text-sm font-medium text-foreground">
                {nombreVisible(seleccionado)}
              </p>
              <p className="truncate text-xs text-muted-foreground">
                {seleccionado.telefono} · {seleccionado.sedes.length}{" "}
                {seleccionado.sedes.length === 1 ? "sede" : "sedes"}
              </p>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-1">
            <button
              type="button"
              onClick={() => setAbierto((prev) => !prev)}
              className="rounded-lg px-2.5 py-1 text-xs font-medium text-primary transition-colors duration-150 hover:bg-card"
            >
              Cambiar
            </button>
            <button
              type="button"
              aria-label="Quitar cliente seleccionado"
              onClick={() => {
                onChange(null);
                setBusqueda("");
                setAbierto(true);
              }}
              className="rounded-lg p-1 text-muted-foreground transition-colors duration-150 hover:bg-card hover:text-foreground"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>
      ) : value && elegido.isLoading ? (
        <Skeleton className="h-14 w-full rounded-xl" />
      ) : (
        <button
          id={controlId}
          type="button"
          onClick={() => setAbierto((prev) => !prev)}
          aria-haspopup="listbox"
          aria-expanded={abierto}
          data-invalid={Boolean(error)}
          className={cn(
            "flex h-10 w-full items-center justify-between rounded-xl border bg-card px-3.5 py-2 text-left text-sm",
            "transition-[border-color,box-shadow] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)]",
            "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
            error ? "border-destructive" : "border-input",
          )}
        >
          <span className="text-muted-foreground">Buscar y seleccionar un cliente...</span>
          <ChevronDown
            className={cn(
              "h-4 w-4 text-muted-foreground transition-transform duration-150",
              abierto && "rotate-180",
            )}
          />
        </button>
      )}

      {value && !seleccionado && falloElegido ? (
        <p role="alert" className="text-xs text-destructive">
          No pudimos cargar el cliente elegido.{" "}
          <button
            type="button"
            onClick={() => void elegido.refetch()}
            className="font-semibold underline"
          >
            Reintentar
          </button>
        </p>
      ) : null}

      {abierto ? (
        <div
          className={cn(
            "absolute top-full left-0 z-30 mt-1.5 w-full origin-top rounded-2xl border border-border bg-popover p-2 shadow-popover",
            "transition-[transform,opacity] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)]",
            "starting:scale-[0.98] starting:opacity-0",
          )}
        >
          <div className="relative mb-2">
            <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              autoFocus
              value={busqueda}
              onChange={(e) => setBusqueda(e.target.value)}
              placeholder="Filtrar por nombre, teléfono o NIT/cédula..."
              aria-label="Buscar cliente"
              className="h-9 pl-9 text-sm"
            />
          </div>

          {isLoading ? (
            <div className="space-y-1.5 p-1">
              <Skeleton className="h-11 w-full" />
              <Skeleton className="h-11 w-full" />
              <Skeleton className="h-11 w-full" />
            </div>
          ) : isError ? (
            <div className="flex items-center justify-between rounded-xl bg-destructive-soft px-3 py-2 text-xs text-destructive">
              <span>No pudimos cargar los clientes.</span>
              <button
                type="button"
                onClick={() => void refetch()}
                className="font-semibold underline"
              >
                Reintentar
              </button>
            </div>
          ) : clientes.length === 0 ? (
            <p className="px-3 py-6 text-center text-sm text-muted-foreground">
              No encontramos clientes con ese criterio.
            </p>
          ) : (
            <ul
              role="listbox"
              aria-label="Clientes"
              aria-busy={isFetching}
              className={cn(
                "max-h-60 space-y-1 overflow-y-auto pr-0.5 transition-opacity duration-150",
                isFetching && "opacity-75",
              )}
            >
              {clientes.map((cliente) => {
                const isSelected = cliente.id === value;
                const sedePrincipal = cliente.sedes[0];
                return (
                  <li key={cliente.id}>
                    <button
                      type="button"
                      role="option"
                      aria-selected={isSelected}
                      onClick={() => {
                        recordarCliente(cliente);
                        onChange(cliente);
                        setAbierto(false);
                        setBusqueda("");
                      }}
                      className={cn(
                        "flex w-full items-center justify-between gap-2 rounded-xl px-3 py-2 text-left transition-colors duration-150",
                        isSelected
                          ? "bg-surface-subtle text-foreground"
                          : "hover:bg-surface-subtle/60",
                      )}
                    >
                      <div className="min-w-0">
                        <p className="truncate text-sm font-medium text-foreground">
                          {nombreVisible(cliente)}
                        </p>
                        <p className="truncate text-xs text-muted-foreground">
                          {cliente.telefono}
                          {sedePrincipal ? ` · ${sedePrincipal.municipio}` : ""}
                        </p>
                      </div>
                      {isSelected ? <Check className="h-4 w-4 shrink-0 text-primary" /> : null}
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
          {!isError && ocultos > 0 ? (
            <p className="px-3 pt-2 text-xs text-muted-foreground">
              Hay {ocultos.toLocaleString("es-CO")} más. Escribe para acotar la búsqueda.
            </p>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}

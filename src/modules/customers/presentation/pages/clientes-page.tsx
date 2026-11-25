"use client";

import { useEffect, useId, useState } from "react";
import Link from "next/link";
import { Search, SearchX, ShieldCheck, UserPlus, Users, X } from "lucide-react";
import type { FiltrosClientes, TipoCliente } from "../../contracts";
import { useClientes } from "../hooks/use-clientes";
import {
  FiltroUbicacionClientes,
  type FiltroUbicacionValor,
} from "../components/filtro-ubicacion-clientes";
import { KpiCardsSkeleton, ResumenKpisClientes } from "../components/resumen-kpis-clientes";
import { TablaClientes, TablaClientesSkeleton } from "../components/tabla-clientes";
import { ApiError } from "@/shared/presentation/api-client";
import { Button, buttonVariants } from "@/shared/presentation/ui/button";
import { EstadoError } from "@/shared/presentation/ui/estado-error";
import { EstadoVacio } from "@/shared/presentation/ui/estado-vacio";
import { GrupoPills } from "@/shared/presentation/ui/grupo-pills";
import { Input } from "@/shared/presentation/ui/input";
import { cn } from "@/shared/presentation/ui/utils";

type FiltroTipo = TipoCliente | "TODOS";

const OPCIONES_TIPO: ReadonlyArray<{ value: FiltroTipo; label: string }> = [
  { value: "TODOS", label: "Todos" },
  { value: "PERSONA", label: "Personas" },
  { value: "EMPRESA", label: "Empresas" },
];

export function ClientesPage() {
  const searchId = useId();
  const [busqueda, setBusqueda] = useState("");
  const [busquedaDebounced, setBusquedaDebounced] = useState("");
  const [tipo, setTipo] = useState<FiltroTipo>("TODOS");
  const [soloConsentimiento, setSoloConsentimiento] = useState(false);
  const [ubicacion, setUbicacion] = useState<FiltroUbicacionValor>({});

  useEffect(() => {
    const timer = setTimeout(() => setBusquedaDebounced(busqueda), 200);
    return () => clearTimeout(timer);
  }, [busqueda]);

  const filtros: FiltrosClientes = {
    q: busquedaDebounced.trim() || undefined,
    tipo,
    consentimiento: soloConsentimiento ? "SI" : "TODOS",
    municipio: ubicacion.municipio,
    barrio: ubicacion.barrio,
  };

  const { data, isLoading, isPlaceholderData, isError, error, refetch } = useClientes(filtros);

  const hayFiltros =
    busqueda.trim().length > 0 ||
    tipo !== "TODOS" ||
    soloConsentimiento ||
    Boolean(ubicacion.municipio || ubicacion.barrio);
  const items = data?.items ?? [];
  const total = data?.resumen.total ?? 0;

  const errorMessage =
    error instanceof ApiError
      ? error.message
      : "No pudimos cargar el directorio de clientes. Revisa tu conexión e intenta de nuevo.";

  function limpiarFiltros() {
    setBusqueda("");
    setBusquedaDebounced("");
    setTipo("TODOS");
    setSoloConsentimiento(false);
    setUbicacion({});
  }

  return (
    <section className="flex min-h-0 flex-1 flex-col gap-4 md:h-full md:overflow-hidden">
      <div className="flex shrink-0 flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="min-w-0">
          <h1 className="text-2xl font-semibold tracking-[-0.02em] text-foreground sm:text-[28px]">
            Clientes
          </h1>
          <p className="mt-0.5 text-sm text-muted-foreground">
            {data ? (
              hayFiltros ? (
                <>
                  <span className="font-medium text-foreground tabular-nums">{data.total}</span> de{" "}
                  <span className="tabular-nums">{total}</span>{" "}
                  {total === 1 ? "cliente" : "clientes"}
                </>
              ) : (
                <>
                  <span className="font-medium text-foreground tabular-nums">{total}</span>{" "}
                  {total === 1 ? "cliente registrado" : "clientes registrados"}
                </>
              )
            ) : (
              "Directorio de personas, empresas y sedes"
            )}
          </p>
        </div>

        <Link
          href="/clientes/nuevo"
          className={cn(buttonVariants({ variant: "primary" }), "w-full sm:w-auto")}
        >
          <UserPlus className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>Crear cliente</span>
        </Link>
      </div>

      {isLoading ? (
        <KpiCardsSkeleton />
      ) : !isError && data ? (
        <ResumenKpisClientes
          total={total}
          personas={data.resumen.personas}
          empresas={data.resumen.empresas}
          conConsentimiento={data.resumen.conConsentimiento}
        />
      ) : null}

      <div className="flex shrink-0 flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-1 flex-col gap-2.5 sm:flex-row sm:items-center">
          <div className="relative flex-1">
            <label htmlFor={searchId} className="sr-only">
              Buscar clientes
            </label>
            <Search
              className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-muted-foreground"
              aria-hidden="true"
            />
            <Input
              id={searchId}
              type="text"
              inputMode="search"
              value={busqueda}
              onChange={(event) => setBusqueda(event.target.value)}
              placeholder="Buscar por nombre, teléfono, documento o dirección..."
              className={cn("pl-10", busqueda ? "pr-9" : "")}
            />
            {busqueda ? (
              <button
                type="button"
                onClick={() => {
                  setBusqueda("");
                  setBusquedaDebounced("");
                }}
                aria-label="Limpiar búsqueda"
                className="absolute top-1/2 right-2.5 -translate-y-1/2 cursor-pointer rounded-lg p-1 text-muted-foreground transition-[opacity,transform,background-color,color] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] starting:scale-95 starting:opacity-0 motion-reduce:starting:scale-100 active:scale-[0.97] [@media(hover:hover)_and_(pointer:fine)]:hover:bg-surface-subtle [@media(hover:hover)_and_(pointer:fine)]:hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <X className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            ) : null}
          </div>

          <FiltroUbicacionClientes
            valor={ubicacion}
            onChange={setUbicacion}
            municipios={data?.ubicaciones.municipios ?? []}
            barrios={data?.ubicaciones.barrios ?? []}
          />
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <GrupoPills
            label="Filtrar por tipo de cliente"
            opciones={OPCIONES_TIPO}
            valor={tipo}
            onChange={setTipo}
          />

          <button
            type="button"
            aria-pressed={soloConsentimiento}
            onClick={() => setSoloConsentimiento((prev) => !prev)}
            className={cn(
              "inline-flex h-10 cursor-pointer items-center gap-2 rounded-xl border px-3.5 text-xs font-medium transition-[background-color,border-color,color,transform] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
              soloConsentimiento
                ? "border-primary bg-primary text-primary-foreground"
                : "border-border bg-card text-muted-foreground [@media(hover:hover)_and_(pointer:fine)]:hover:bg-surface-subtle [@media(hover:hover)_and_(pointer:fine)]:hover:text-foreground",
            )}
          >
            <ShieldCheck className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>Solo con consentimiento</span>
          </button>
        </div>
      </div>

      <div
        className={cn(
          "flex min-h-0 flex-1 flex-col overflow-hidden transition-opacity duration-150 ease-[cubic-bezier(0.23,1,0.32,1)]",
          isPlaceholderData && "opacity-65",
        )}
      >
        {isLoading ? (
          <TablaClientesSkeleton />
        ) : isError ? (
          <EstadoError mensaje={errorMessage} onReintentar={() => void refetch()} />
        ) : items.length === 0 && !hayFiltros ? (
          <EstadoVacio
            icon={<Users className="h-5 w-5" aria-hidden="true" />}
            titulo="Aún no hay clientes"
            descripcion="Crea tu primer cliente para agendar servicios y llevar su historial."
            accion={
              <Link href="/clientes/nuevo" className={buttonVariants({ variant: "primary" })}>
                <UserPlus className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>Crear cliente</span>
              </Link>
            }
          />
        ) : items.length === 0 && hayFiltros ? (
          <EstadoVacio
            icon={<SearchX className="h-5 w-5" aria-hidden="true" />}
            titulo="Sin coincidencias"
            descripcion="Prueba cambiando los términos de búsqueda o quitando los filtros."
            accion={
              <Button variant="outline" onClick={limpiarFiltros}>
                Limpiar filtros
              </Button>
            }
          />
        ) : (
          <TablaClientes items={items} />
        )}
      </div>
    </section>
  );
}

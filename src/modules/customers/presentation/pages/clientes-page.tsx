"use client";

import { useEffect, useId, useState } from "react";
import Link from "next/link";
import { Building2, Search, SearchX, ShieldCheck, UserPlus, Users, X, type LucideIcon } from "lucide-react";
import type { FiltrosClientes, TipoCliente } from "../../contracts";
import { useClientes } from "../hooks/use-clientes";
import { TablaClientes, TablaClientesSkeleton } from "../components/tabla-clientes";
import { ApiError } from "@/shared/presentation/api-client";
import { Button, buttonVariants } from "@/shared/presentation/ui/button";
import { Card, CardContent } from "@/shared/presentation/ui/card";
import { EstadoError } from "@/shared/presentation/ui/estado-error";
import { EstadoVacio } from "@/shared/presentation/ui/estado-vacio";
import { Input } from "@/shared/presentation/ui/input";
import { Skeleton } from "@/shared/presentation/ui/skeleton";
import { cn } from "@/shared/presentation/ui/utils";

type FiltroTipo = TipoCliente | "TODOS";

const OPCIONES_TIPO: ReadonlyArray<{ value: FiltroTipo; label: string }> = [
  { value: "TODOS", label: "Todos" },
  { value: "PERSONA", label: "Personas" },
  { value: "EMPRESA", label: "Empresas" },
];

function KpiCard({ label, valor, detalle, icon: Icon }: { label: string; valor: string | number; detalle: string; icon: LucideIcon }) {
  return (
    <Card>
      <CardContent className="p-5 sm:p-5">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <p className="text-xs font-medium text-muted-foreground">{label}</p>
            <p className="mt-2 text-3xl font-semibold tracking-[-0.02em] text-foreground tabular-nums">{valor}</p>
            <p className="mt-1 text-xs text-muted-foreground tabular-nums">{detalle}</p>
          </div>
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-surface-subtle text-primary">
            <Icon className="h-4 w-4" aria-hidden="true" />
          </span>
        </div>
      </CardContent>
    </Card>
  );
}

function KpiCardsSkeleton() {
  return (
    <div className="grid shrink-0 gap-4 sm:grid-cols-3" aria-hidden="true">
      {[0, 1, 2].map((index) => (
        <Card key={index}>
          <CardContent className="p-5 sm:p-5">
            <div className="flex items-start justify-between gap-3">
              <div className="space-y-2.5">
                <Skeleton className="h-4 w-32" />
                <Skeleton className="h-8 w-20" />
                <Skeleton className="h-3.5 w-36" />
              </div>
              <Skeleton className="h-9 w-9 shrink-0 rounded-xl" />
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}

export function ClientesPage() {
  const searchId = useId();
  const [busqueda, setBusqueda] = useState("");
  const [busquedaDebounced, setBusquedaDebounced] = useState("");
  const [tipo, setTipo] = useState<FiltroTipo>("TODOS");
  const [soloConsentimiento, setSoloConsentimiento] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setBusquedaDebounced(busqueda), 200);
    return () => clearTimeout(timer);
  }, [busqueda]);

  const filtros: FiltrosClientes = {
    q: busquedaDebounced.trim() || undefined,
    tipo,
    consentimiento: soloConsentimiento ? "SI" : "TODOS",
  };

  const { data, isLoading, isError, error, refetch } = useClientes(filtros);

  const hayFiltros = busqueda.trim().length > 0 || tipo !== "TODOS" || soloConsentimiento;
  const items = data?.items ?? [];
  const total = data?.resumen.total ?? 0;
  const personas = data?.resumen.personas ?? 0;
  const empresas = data?.resumen.empresas ?? 0;
  const conConsentimiento = data?.resumen.conConsentimiento ?? 0;
  const porcentajeConsentimiento = total > 0 ? Math.round((conConsentimiento / total) * 100) : 0;

  const errorMessage =
    error instanceof ApiError
      ? error.message
      : "No pudimos cargar el directorio de clientes. Revisa tu conexión e intenta de nuevo.";

  function limpiarFiltros() {
    setBusqueda("");
    setBusquedaDebounced("");
    setTipo("TODOS");
    setSoloConsentimiento(false);
  }

  return (
    <section className="flex min-h-0 flex-1 flex-col gap-4 md:h-full md:overflow-hidden">
      <div className="flex shrink-0 flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="min-w-0">
          <h1 className="text-2xl font-semibold tracking-[-0.02em] text-foreground sm:text-[28px]">Clientes</h1>
          <p className="mt-0.5 text-sm text-muted-foreground">
            {data ? (
              hayFiltros ? (
                <>
                  <span className="font-medium text-foreground tabular-nums">{data.total}</span> de{" "}
                  <span className="tabular-nums">{total}</span> {total === 1 ? "cliente" : "clientes"}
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

        <Link href="/clientes/nuevo" className={cn(buttonVariants({ variant: "primary" }), "w-full sm:w-auto")}>
          <UserPlus className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>Crear cliente</span>
        </Link>
      </div>

      {isLoading ? (
        <KpiCardsSkeleton />
      ) : !isError ? (
        <div className="grid shrink-0 gap-4 sm:grid-cols-3">
          <KpiCard label="Total clientes" valor={total} detalle="Activos en el directorio" icon={Users} />
          <KpiCard label="Personas / Empresas" valor={`${personas} / ${empresas}`} detalle={`${personas} personas · ${empresas} empresas`} icon={Building2} />
          <KpiCard
            label="Con consentimiento Ley 1581"
            valor={conConsentimiento}
            detalle={total > 0 ? `${porcentajeConsentimiento}% del total autorizado` : "Sin registros aún"}
            icon={ShieldCheck}
          />
        </div>
      ) : null}

      <div className="flex shrink-0 flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="relative flex-1">
          <label htmlFor={searchId} className="sr-only">
            Buscar clientes
          </label>
          <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
          <Input
            id={searchId}
            type="text"
            inputMode="search"
            value={busqueda}
            onChange={(event) => setBusqueda(event.target.value)}
            placeholder="Buscar por nombre, teléfono, documento o ciudad..."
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
              className="absolute top-1/2 right-2.5 -translate-y-1/2 cursor-pointer rounded-lg p-1 text-muted-foreground transition-colors duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] hover:bg-surface-subtle hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <X className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          ) : null}
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div role="group" aria-label="Filtrar por tipo de cliente" className="inline-flex h-10 items-center rounded-xl border border-border bg-card p-1 shadow-xs">
            {OPCIONES_TIPO.map((opcion) => {
              const activo = tipo === opcion.value;
              return (
                <button
                  key={opcion.value}
                  type="button"
                  aria-pressed={activo}
                  onClick={() => setTipo(opcion.value)}
                  className={cn(
                    "cursor-pointer rounded-lg px-3 py-1.5 text-xs font-medium transition-[background-color,color,transform] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                    activo ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:bg-surface-subtle/60 hover:text-foreground",
                  )}
                >
                  {opcion.label}
                </button>
              );
            })}
          </div>

          <button
            type="button"
            aria-pressed={soloConsentimiento}
            onClick={() => setSoloConsentimiento((prev) => !prev)}
            className={cn(
              "inline-flex h-10 cursor-pointer items-center gap-2 rounded-xl border px-3.5 text-xs font-medium transition-[background-color,border-color,color,transform] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
              soloConsentimiento
                ? "border-primary bg-primary text-primary-foreground"
                : "border-border bg-card text-muted-foreground hover:bg-surface-subtle hover:text-foreground",
            )}
          >
            <ShieldCheck className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>Solo con consentimiento</span>
          </button>
        </div>
      </div>

      <div className="flex min-h-0 flex-1 flex-col overflow-hidden">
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

"use client";

import { useEffect, useId, useState } from "react";
import { CheckCircle2, CircleDollarSign, Plus, Search, SearchX, ShieldCheck, Wrench, X, type LucideIcon } from "lucide-react";
import type { FiltrosServicios, ServicioDto } from "../../contracts";
import { useServicios } from "../hooks/use-servicios";
import { ModalServicioForm } from "../components/modal-servicio";
import { ModalConfirmarEstadoServicio, ModalDetalleServicio } from "../components/modales-detalle-servicio";
import { TablaServicios, TablaServiciosSkeleton } from "../components/tabla-servicios";
import { ApiError } from "@/shared/presentation/api-client";
import { formatCop } from "@/shared/presentation/format";
import { Button } from "@/shared/presentation/ui/button";
import { Card, CardContent } from "@/shared/presentation/ui/card";
import { EstadoError } from "@/shared/presentation/ui/estado-error";
import { EstadoVacio } from "@/shared/presentation/ui/estado-vacio";
import { Input } from "@/shared/presentation/ui/input";
import { Skeleton } from "@/shared/presentation/ui/skeleton";
import { cn } from "@/shared/presentation/ui/utils";

type FiltroEstado = NonNullable<FiltrosServicios["estado"]>;

const OPCIONES_ESTADO: ReadonlyArray<{ value: FiltroEstado; label: string }> = [
  { value: "TODOS", label: "Todos" },
  { value: "ACTIVOS", label: "Activos" },
  { value: "INACTIVOS", label: "Inactivos" },
];

function KpiCard({ label, valor, detalle, icon: Icon }: { label: string; valor: string | number; detalle: string; icon: LucideIcon }) {
  return (
    <Card>
      <CardContent className="p-5 sm:p-5">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <p className="text-xs font-medium text-muted-foreground">{label}</p>
            <p className="mt-2 truncate text-2xl font-semibold tracking-[-0.02em] text-foreground tabular-nums sm:text-[28px]">{valor}</p>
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
    <div className="grid shrink-0 gap-4 sm:grid-cols-2 xl:grid-cols-4" aria-hidden="true">
      {[0, 1, 2, 3].map((index) => (
        <Card key={index}>
          <CardContent className="p-5 sm:p-5">
            <div className="flex items-start justify-between gap-3">
              <div className="space-y-2.5">
                <Skeleton className="h-4 w-28" />
                <Skeleton className="h-8 w-24" />
                <Skeleton className="h-3.5 w-32" />
              </div>
              <Skeleton className="h-9 w-9 shrink-0 rounded-xl" />
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}

export function ServiciosPage() {
  const searchId = useId();
  const [busqueda, setBusqueda] = useState("");
  const [busquedaDebounced, setBusquedaDebounced] = useState("");
  const [estado, setEstado] = useState<FiltroEstado>("TODOS");
  const [soloCertificado, setSoloCertificado] = useState(false);
  const [formModal, setFormModal] = useState<{ open: boolean; servicio: ServicioDto | null }>({ open: false, servicio: null });
  const [servicioDetalle, setServicioDetalle] = useState<ServicioDto | null>(null);
  const [servicioEstado, setServicioEstado] = useState<ServicioDto | null>(null);

  useEffect(() => {
    const timer = setTimeout(() => setBusquedaDebounced(busqueda), 200);
    return () => clearTimeout(timer);
  }, [busqueda]);

  const filtros: FiltrosServicios = {};
  if (busquedaDebounced.trim()) filtros.q = busquedaDebounced.trim();
  if (estado !== "TODOS") filtros.estado = estado;
  if (soloCertificado) filtros.soloCertificado = true;

  const resumenQuery = useServicios({});
  const listaQuery = useServicios(filtros);

  const todos = resumenQuery.data ?? [];
  const items = listaQuery.data ?? [];
  const total = todos.length;
  const activos = todos.filter((s) => s.activo).length;
  const inactivos = total - activos;
  const conCertificado = todos.filter((s) => s.requiereCertificado).length;
  const tarifasMedias = todos
    .map((s) => {
      if (s.precioMinM2 !== null && s.precioMaxM2 !== null) return (s.precioMinM2 + s.precioMaxM2) / 2;
      return s.precioMinM2 ?? s.precioMaxM2;
    })
    .filter((v): v is number => v !== null);
  const tarifaPromedioM2 =
    tarifasMedias.length > 0
      ? Math.round(tarifasMedias.reduce((acc, v) => acc + v, 0) / tarifasMedias.length)
      : null;

  const hayFiltros = busqueda.trim().length > 0 || estado !== "TODOS" || soloCertificado;
  const hayFiltrosAplicados = Boolean(filtros.q) || estado !== "TODOS" || soloCertificado;

  const errorActual = listaQuery.error ?? resumenQuery.error;
  const errorMessage =
    errorActual instanceof ApiError
      ? errorActual.message
      : "No pudimos cargar el catálogo de servicios. Revisa tu conexión e intenta de nuevo.";

  const kpis = [
    { label: "Total servicios", valor: total, detalle: total > 0 ? `${inactivos} ${inactivos === 1 ? "inactivo" : "inactivos"}` : "Catálogo vacío", icon: Wrench },
    { label: "Activos", valor: activos, detalle: total > 0 ? `${Math.round((activos / total) * 100)}% del catálogo` : "Sin servicios aún", icon: CheckCircle2 },
    { label: "Con certificado", valor: conCertificado, detalle: total > 0 ? "Requieren certificado sanitario" : "Sin servicios aún", icon: ShieldCheck },
    {
      label: "Tarifa promedio / m²",
      valor: tarifaPromedioM2 !== null ? `${formatCop(tarifaPromedioM2)} / m²` : "Por cotizar",
      detalle:
        tarifasMedias.length > 0
          ? `Sobre ${tarifasMedias.length} ${tarifasMedias.length === 1 ? "servicio con tarifa" : "servicios con tarifa"}`
          : "Sin tarifas definidas",
      icon: CircleDollarSign,
    },
  ];

  function limpiarFiltros() {
    setBusqueda("");
    setBusquedaDebounced("");
    setEstado("TODOS");
    setSoloCertificado(false);
  }

  function abrirCrear() {
    setFormModal({ open: true, servicio: null });
  }

  function abrirEditar(servicio: ServicioDto) {
    setServicioDetalle(null);
    setFormModal({ open: true, servicio });
  }

  return (
    <section className="flex min-h-0 flex-1 flex-col gap-4 md:h-full md:overflow-hidden">
      <div className="flex shrink-0 flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="min-w-0">
          <h1 className="text-2xl font-semibold tracking-[-0.02em] text-foreground sm:text-[28px]">Servicios</h1>
          <p className="mt-0.5 text-sm text-muted-foreground">
            {resumenQuery.data && listaQuery.data ? (
              hayFiltrosAplicados ? (
                <>
                  <span className="font-medium text-foreground tabular-nums">{items.length}</span> de{" "}
                  <span className="tabular-nums">{total}</span> {total === 1 ? "servicio" : "servicios"}
                </>
              ) : (
                <>
                  <span className="font-medium text-foreground tabular-nums">{total}</span>{" "}
                  {total === 1 ? "servicio en el catálogo" : "servicios en el catálogo"}
                </>
              )
            ) : (
              "Catálogo de tratamientos, tarifas por m² y frecuencias de refuerzo"
            )}
          </p>
        </div>

        <Button type="button" onClick={abrirCrear} className="w-full sm:w-auto">
          <Plus className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>Crear servicio</span>
        </Button>
      </div>

      {resumenQuery.isLoading ? (
        <KpiCardsSkeleton />
      ) : !resumenQuery.isError ? (
        <div className="grid shrink-0 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {kpis.map((kpi) => (
            <KpiCard key={kpi.label} label={kpi.label} valor={kpi.valor} detalle={kpi.detalle} icon={kpi.icon} />
          ))}
        </div>
      ) : null}

      <div className="flex shrink-0 flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="relative flex-1">
          <label htmlFor={searchId} className="sr-only">Buscar servicios</label>
          <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
          <Input
            id={searchId} type="text" inputMode="search" value={busqueda}
            onChange={(event) => setBusqueda(event.target.value)}
            placeholder="Buscar por nombre o descripción..."
            className={cn("pl-10", busqueda ? "pr-9" : "")}
          />
          {busqueda ? (
            <button
              type="button" aria-label="Limpiar búsqueda"
              onClick={() => { setBusqueda(""); setBusquedaDebounced(""); }}
              className="absolute top-1/2 right-2.5 -translate-y-1/2 cursor-pointer rounded-lg p-1 text-muted-foreground transition-colors duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] hover:bg-surface-subtle hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <X className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          ) : null}
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div role="group" aria-label="Filtrar por estado" className="inline-flex h-10 items-center rounded-xl border border-border bg-card p-1 shadow-xs">
            {OPCIONES_ESTADO.map((opcion) => {
              const activo = estado === opcion.value;
              return (
                <button
                  key={opcion.value} type="button" aria-pressed={activo} onClick={() => setEstado(opcion.value)}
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
            type="button" aria-pressed={soloCertificado} onClick={() => setSoloCertificado((prev) => !prev)}
            className={cn(
              "inline-flex h-10 cursor-pointer items-center gap-2 rounded-xl border px-3.5 text-xs font-medium transition-[background-color,border-color,color,transform] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
              soloCertificado ? "border-primary bg-primary text-primary-foreground" : "border-border bg-card text-muted-foreground hover:bg-surface-subtle hover:text-foreground",
            )}
          >
            <ShieldCheck className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>Solo con certificado</span>
          </button>
        </div>
      </div>

      <div className="flex min-h-0 flex-1 flex-col overflow-hidden">
        {listaQuery.isLoading ? (
          <TablaServiciosSkeleton />
        ) : listaQuery.isError ? (
          <EstadoError
            mensaje={errorMessage}
            onReintentar={() => { void listaQuery.refetch(); if (resumenQuery.isError) void resumenQuery.refetch(); }}
          />
        ) : items.length === 0 && !hayFiltros && !hayFiltrosAplicados ? (
          <EstadoVacio
            icon={<Wrench className="h-5 w-5" aria-hidden="true" />}
            titulo="Aún no hay servicios"
            descripcion="Crea tu primer servicio para definir tarifas por m² y frecuencias de refuerzo."
            accion={<Button type="button" onClick={abrirCrear}><Plus className="h-4 w-4 shrink-0" aria-hidden="true" /><span>Crear servicio</span></Button>}
          />
        ) : items.length === 0 ? (
          <EstadoVacio
            icon={<SearchX className="h-5 w-5" aria-hidden="true" />}
            titulo="Sin coincidencias"
            descripcion="Prueba cambiando los términos de búsqueda o quitando los filtros."
            accion={<Button type="button" variant="outline" onClick={limpiarFiltros}>Limpiar filtros</Button>}
          />
        ) : (
          <TablaServicios items={items} onVer={(s) => setServicioDetalle(s)} onEditar={abrirEditar} onToggleActivo={(s) => setServicioEstado(s)} />
        )}
      </div>

      <ModalServicioForm open={formModal.open} servicio={formModal.servicio} onClose={() => setFormModal({ open: false, servicio: null })} />
      <ModalDetalleServicio servicio={servicioDetalle} onClose={() => setServicioDetalle(null)} onEditar={abrirEditar} />
      <ModalConfirmarEstadoServicio servicio={servicioEstado} onClose={() => setServicioEstado(null)} />
    </section>
  );
}

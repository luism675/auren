"use client";

import { useEffect, useId, useMemo, useState, type ReactNode } from "react";
import { CalendarClock, Gift, MessageSquareHeart, Search, X } from "lucide-react";
import type {
  EstadoReferido,
  FiltrosPorVencer,
  FiltrosReferidos,
  FiltrosValoraciones,
  ReferidoDto,
  RetencionResumenDto,
  ValoracionDto,
} from "../../contracts";
import { useMarcarValoracionAtendida, usePorVencer, useReferidos, useValoraciones } from "../hooks/use-retencion";
import { ModalGestionarReferido } from "../components/modal-gestionar-referido";
import { TablaPorVencer, TablaPorVencerSkeleton } from "../components/tabla-por-vencer";
import { TablaReferidos, TablaReferidosSkeleton } from "../components/tabla-referidos";
import { TablaValoraciones, TablaValoracionesSkeleton } from "../components/tabla-valoraciones";
import { ApiError } from "@/shared/presentation/api-client";
import { Button } from "@/shared/presentation/ui/button";
import { Card, CardContent } from "@/shared/presentation/ui/card";
import { EstadoError } from "@/shared/presentation/ui/estado-error";
import { EstadoVacio } from "@/shared/presentation/ui/estado-vacio";
import { Input } from "@/shared/presentation/ui/input";
import { Skeleton } from "@/shared/presentation/ui/skeleton";
import { toast } from "@/shared/presentation/ui/toast";
import { cn } from "@/shared/presentation/ui/utils";

type TabRetencion = "por-vencer" | "valoraciones" | "referidos";
type VentanaPorVencer = NonNullable<FiltrosPorVencer["ventana"]>;
type FiltroValoracion = NonNullable<FiltrosValoraciones["filtro"]>;
type FiltroEstadoReferido = EstadoReferido | "TODOS";

const TABS_RETENCION = [
  { value: "por-vencer", label: "Por vencer" },
  { value: "valoraciones", label: "Valoraciones" },
  { value: "referidos", label: "Referidos" },
] as const;

const VENTANAS_POR_VENCER: ReadonlyArray<{ value: VentanaPorVencer; label: string }> = [
  { value: "TODOS", label: "Todos" }, { value: "VENCIDOS", label: "Vencidos" },
  { value: "7_DIAS", label: "Próximos 7 días" }, { value: "30_DIAS", label: "Próximos 30 días" },
];

const FILTROS_VALORACIONES: ReadonlyArray<{ value: FiltroValoracion; label: string }> = [
  { value: "TODAS", label: "Todas" }, { value: "SIN_ATENDER", label: "Sin atender" },
  { value: "INCONFORMES", label: "Inconformes" }, { value: "ATENDIDAS", label: "Atendidas" },
];

const ESTADOS_REFERIDOS_FILTRO: ReadonlyArray<{ value: FiltroEstadoReferido; label: string }> = [
  { value: "TODOS", label: "Todos" }, { value: "PENDIENTE", label: "Pendiente" },
  { value: "CONTACTADO", label: "Contactado" }, { value: "CONVERTIDO", label: "Convertido" },
  { value: "DESCARTADO", label: "Descartado" },
];

const SEARCH_META: Record<TabRetencion, { label: string; placeholder: string }> = {
  "por-vencer": { label: "Buscar clientes por vencer", placeholder: "Buscar por cliente, teléfono, municipio, servicio u #orden..." },
  valoraciones: { label: "Buscar valoraciones", placeholder: "Buscar por #orden, cliente, técnico, servicio o comentario..." },
  referidos: { label: "Buscar referidos", placeholder: "Buscar por referido, quien recomienda, código o teléfono..." },
};

const EMPTY_META: Record<TabRetencion, { icon: ReactNode; titulo: string; descripcion: string }> = {
  "por-vencer": { icon: <CalendarClock className="h-5 w-5" aria-hidden="true" />, titulo: "No hay refuerzos próximos a vencer", descripcion: "Cuando los servicios finalizados entren en su ventana de seguimiento aparecerán aquí." },
  valoraciones: { icon: <MessageSquareHeart className="h-5 w-5" aria-hidden="true" />, titulo: "Aún no hay valoraciones registradas", descripcion: "Las encuestas enviadas por los clientes desde su portal se mostrarán en esta bandeja." },
  referidos: { icon: <Gift className="h-5 w-5" aria-hidden="true" />, titulo: "Aún no hay referidos registrados", descripcion: "Cuando un cliente recomiende un contacto desde su portal aparecerá aquí." },
};

function RetencionKpiSkeletons() {
  return (
    <div className="grid shrink-0 gap-4 sm:grid-cols-2 xl:grid-cols-4" aria-hidden="true">
      {[0, 1, 2, 3].map((idx) => (
        <Card key={idx}><CardContent className="p-5 sm:p-5"><Skeleton className="h-3.5 w-32" /><Skeleton className="mt-2.5 h-8 w-20" /><Skeleton className="mt-3 h-3.5 w-28" /></CardContent></Card>
      ))}
    </div>
  );
}

function RetencionKpis({ resumen }: { resumen: RetencionResumenDto }) {
  const tarjetas = [
    { etiqueta: "Refuerzos por vencer", valor: String(resumen.porVencerTotal), detalle: `${resumen.vencidosCount} ${resumen.vencidosCount === 1 ? "vencido" : "vencidos"}` },
    { etiqueta: "Inconformes sin atender", valor: String(resumen.inconformesSinAtender), detalle: resumen.inconformesSinAtender > 0 ? "Requieren seguimiento pronto" : "Sin novedades pendientes" },
    { etiqueta: "Satisfacción promedio", valor: resumen.puntajePromedio !== null ? `${resumen.puntajePromedio} / 5` : "Sin datos", detalle: "Promedio en valoraciones recibidas" },
    { etiqueta: "Referidos activos", valor: String(resumen.referidosActivos), detalle: `${resumen.referidosConvertidos} ${resumen.referidosConvertidos === 1 ? "convertido" : "convertidos"}` },
  ];
  return (
    <section aria-label="Resumen de retención de clientes" className="grid shrink-0 gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {tarjetas.map((card) => (
        <Card key={card.etiqueta}><CardContent className="p-5 sm:p-5">
          <p className="text-xs font-medium text-muted-foreground">{card.etiqueta}</p>
          <p className="mt-2 text-2xl font-semibold tracking-[-0.02em] tabular-nums text-foreground sm:text-[28px]">{card.valor}</p>
          <p className="mt-2 text-xs tabular-nums text-muted-foreground">{card.detalle}</p>
        </CardContent></Card>
      ))}
    </section>
  );
}

function FilterPills<T extends string>({ label, options, value, onChange }: {
  label: string; options: ReadonlyArray<{ value: T; label: string }>; value: T; onChange: (next: T) => void;
}) {
  return (
    <div role="group" aria-label={label} className="flex flex-wrap items-center gap-1.5">
      {options.map((opcion) => {
        const activo = value === opcion.value;
        return (
          <button
            key={opcion.value} type="button" aria-pressed={activo} onClick={() => onChange(opcion.value)}
            className={cn(
              "inline-flex h-8 cursor-pointer items-center rounded-full border px-3 text-xs font-medium",
              "transition-[background-color,border-color,color,transform] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)]",
              "active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
              activo ? "border-primary bg-primary text-primary-foreground" : "border-border bg-card text-muted-foreground hover:bg-surface-subtle hover:text-foreground",
            )}
          >{opcion.label}</button>
        );
      })}
    </div>
  );
}

export function RetencionPage() {
  const searchInputId = useId();
  const [tab, setTab] = useState<TabRetencion>("por-vencer");
  const [busqueda, setBusqueda] = useState("");
  const [busquedaDebounced, setBusquedaDebounced] = useState("");
  const [ventana, setVentana] = useState<VentanaPorVencer>("TODOS");
  const [filtroValoracion, setFiltroValoracion] = useState<FiltroValoracion>("TODAS");
  const [estadoReferido, setEstadoReferido] = useState<FiltroEstadoReferido>("TODOS");
  const [atendiendoId, setAtendiendoId] = useState<string | null>(null);
  const [referidoSeleccionado, setReferidoSeleccionado] = useState<ReferidoDto | null>(null);

  useEffect(() => {
    const timer = setTimeout(() => setBusquedaDebounced(busqueda), 200);
    return () => clearTimeout(timer);
  }, [busqueda]);

  const qActivo = busquedaDebounced.trim() || undefined;
  const filtrosPorVencer = useMemo<FiltrosPorVencer>(() => ({ q: tab === "por-vencer" ? qActivo : undefined, ventana }), [tab, qActivo, ventana]);
  const filtrosValoraciones = useMemo<FiltrosValoraciones>(() => ({ q: tab === "valoraciones" ? qActivo : undefined, filtro: filtroValoracion }), [tab, qActivo, filtroValoracion]);
  const filtrosReferidos = useMemo<FiltrosReferidos>(() => ({ q: tab === "referidos" ? qActivo : undefined, estado: estadoReferido }), [tab, qActivo, estadoReferido]);

  const porVencerQuery = usePorVencer(filtrosPorVencer);
  const valoracionesQuery = useValoraciones(filtrosValoraciones);
  const referidosQuery = useReferidos(filtrosReferidos);
  const marcarAtendida = useMarcarValoracionAtendida();

  const activeQuery = tab === "por-vencer" ? porVencerQuery : tab === "valoraciones" ? valoracionesQuery : referidosQuery;
  const resumen = activeQuery.data?.resumen ?? porVencerQuery.data?.resumen ?? valoracionesQuery.data?.resumen ?? referidosQuery.data?.resumen;
  const referidoActivo = useMemo(
    () => (referidoSeleccionado ? (referidosQuery.data?.items.find((r) => r.id === referidoSeleccionado.id) ?? referidoSeleccionado) : null),
    [referidosQuery.data?.items, referidoSeleccionado],
  );

  function cambiarTab(nextTab: TabRetencion) {
    setTab(nextTab);
    setBusqueda("");
    setBusquedaDebounced("");
  }

  function limpiarFiltros() {
    setBusqueda("");
    setBusquedaDebounced("");
    if (tab === "por-vencer") setVentana("TODOS");
    else if (tab === "valoraciones") setFiltroValoracion("TODAS");
    else setEstadoReferido("TODOS");
  }

  async function handleAtenderValoracion(v: ValoracionDto) {
    setAtendiendoId(v.id);
    try {
      await marcarAtendida.mutateAsync(v.id);
      toast.success("Valoración marcada como atendida");
    } catch (error) {
      toast.error(error instanceof ApiError ? error.message : "No pudimos marcar la valoración como atendida. Revisa tu conexión e intenta de nuevo.");
    } finally {
      setAtendiendoId(null);
    }
  }

  const hayFiltros =
    tab === "por-vencer" ? Boolean(filtrosPorVencer.q || ventana !== "TODOS")
      : tab === "valoraciones" ? Boolean(filtrosValoraciones.q || filtroValoracion !== "TODAS")
        : Boolean(filtrosReferidos.q || estadoReferido !== "TODOS");
  const errorMensaje = activeQuery.error instanceof Error && activeQuery.error.message ? activeQuery.error.message : "Revisa tu conexión e intenta de nuevo.";
  const emptyMeta = EMPTY_META[tab];
  const searchMeta = SEARCH_META[tab];

  return (
    <div className="flex min-h-0 flex-1 flex-col gap-4 md:h-full md:overflow-hidden">
      <header className="flex shrink-0 flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="min-w-0">
          <h1 className="text-2xl font-semibold tracking-[-0.02em] text-foreground sm:text-[28px]">Retención de clientes</h1>
          <p className="mt-0.5 text-sm text-muted-foreground">Refuerzos próximos a vencer, seguimiento de valoraciones y programa de referidos</p>
        </div>
        <div role="tablist" aria-label="Secciones de retención" className="inline-flex w-full items-center rounded-xl border border-border bg-surface-subtle/70 p-1 lg:w-auto">
          {TABS_RETENCION.map((opcion, idx) => {
            const activo = tab === opcion.value;
            return (
              <button
                key={opcion.value}
                type="button"
                role="tab"
                aria-selected={activo}
                onClick={() => cambiarTab(opcion.value)}
                onKeyDown={(e) => {
                  if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
                  const delta = e.key === "ArrowRight" ? 1 : -1;
                  const next = TABS_RETENCION[(idx + delta + TABS_RETENCION.length) % TABS_RETENCION.length];
                  if (next) cambiarTab(next.value);
                }}
                className={cn(
                  "inline-flex h-8 flex-1 cursor-pointer items-center justify-center rounded-lg px-3.5 text-xs font-medium whitespace-nowrap lg:flex-initial",
                  "transition-[background-color,color,transform] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)]",
                  "active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                  activo ? "bg-card text-foreground shadow-card" : "text-muted-foreground hover:text-foreground",
                )}
              >
                {opcion.label}
              </button>
            );
          })}
        </div>
      </header>

      {!resumen && activeQuery.isLoading ? <RetencionKpiSkeletons /> : resumen ? <RetencionKpis resumen={resumen} /> : null}

      <section aria-label="Filtros de retención" className="shrink-0 space-y-2.5">
        <div className="relative">
          <label htmlFor={searchInputId} className="sr-only">{searchMeta.label}</label>
          <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
          <Input id={searchInputId} value={busqueda} onChange={(e) => setBusqueda(e.target.value)} placeholder={searchMeta.placeholder} className={cn("pl-10", busqueda ? "pr-10" : "")} />
          {busqueda ? (
            <button
              type="button"
              aria-label="Limpiar búsqueda"
              onClick={() => { setBusqueda(""); setBusquedaDebounced(""); }}
              className="absolute top-1/2 right-1.5 flex h-7 w-7 -translate-y-1/2 cursor-pointer items-center justify-center rounded-lg text-muted-foreground transition-colors duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] hover:bg-surface-subtle hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <X className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          ) : null}
        </div>
        {tab === "por-vencer" ? (
          <FilterPills label="Filtrar por ventana de refuerzo" options={VENTANAS_POR_VENCER} value={ventana} onChange={setVentana} />
        ) : tab === "valoraciones" ? (
          <FilterPills label="Filtrar valoraciones" options={FILTROS_VALORACIONES} value={filtroValoracion} onChange={setFiltroValoracion} />
        ) : (
          <FilterPills label="Filtrar referidos por estado" options={ESTADOS_REFERIDOS_FILTRO} value={estadoReferido} onChange={setEstadoReferido} />
        )}
      </section>

      <div className="flex min-h-0 flex-1 flex-col overflow-hidden">
        {activeQuery.isLoading ? (
          tab === "por-vencer" ? <TablaPorVencerSkeleton /> : tab === "valoraciones" ? <TablaValoracionesSkeleton /> : <TablaReferidosSkeleton />
        ) : activeQuery.isError ? (
          <EstadoError mensaje={errorMensaje} onReintentar={() => void activeQuery.refetch()} />
        ) : activeQuery.data && activeQuery.data.items.length === 0 ? (
          hayFiltros ? (
            <EstadoVacio icon={<Search className="h-5 w-5" aria-hidden="true" />} titulo="Sin resultados con esos filtros" descripcion="Ajusta la búsqueda o cambia el filtro seleccionado para ver más registros." accion={<Button variant="outline" onClick={limpiarFiltros}>Limpiar filtros</Button>} />
          ) : (
            <EstadoVacio icon={emptyMeta.icon} titulo={emptyMeta.titulo} descripcion={emptyMeta.descripcion} />
          )
        ) : tab === "por-vencer" && porVencerQuery.data ? (
          <TablaPorVencer items={porVencerQuery.data.items} />
        ) : tab === "valoraciones" && valoracionesQuery.data ? (
          <TablaValoraciones items={valoracionesQuery.data.items} atendiendoId={atendiendoId} onAtender={handleAtenderValoracion} />
        ) : referidosQuery.data ? (
          <TablaReferidos items={referidosQuery.data.items} onGestionar={setReferidoSeleccionado} />
        ) : null}
      </div>

      <ModalGestionarReferido referido={referidoActivo} onClose={() => setReferidoSeleccionado(null)} />
    </div>
  );
}

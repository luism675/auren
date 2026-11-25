"use client";

import { useEffect, useId, useMemo, useState } from "react";
import { Activity, Clock, Search, SearchX, Trash2, Users, X, type LucideIcon } from "lucide-react";
import {
  ACCIONES_AUDITORIA,
  MODULOS_AUDITORIA,
  type AccionAuditoria,
  type AuditoriaResumenDto,
  type FiltrosAuditoria,
  type LogAuditoriaDto,
  type ModuloAuditoria,
} from "../../contracts";
import { useAuditoria } from "../hooks/use-auditoria";
import { etiquetaAccion, etiquetaModulo, formatDuracion } from "../components/badge-accion-auditoria";
import { ModalDetalleLog } from "../components/modal-detalle-log";
import { TablaLogs, TablaLogsSkeleton } from "../components/tabla-logs";
import { TablaSesiones, TablaSesionesSkeleton } from "../components/tabla-sesiones";
import { ROLES, type Rol } from "@/shared/application/actor";
import { ApiError } from "@/shared/presentation/api-client";
import { Button } from "@/shared/presentation/ui/button";
import { Card, CardContent } from "@/shared/presentation/ui/card";
import { EstadoError } from "@/shared/presentation/ui/estado-error";
import { EstadoVacio } from "@/shared/presentation/ui/estado-vacio";
import { Input } from "@/shared/presentation/ui/input";
import { Select } from "@/shared/presentation/ui/select";
import { Skeleton } from "@/shared/presentation/ui/skeleton";
import { cn } from "@/shared/presentation/ui/utils";

type TabAuditoria = "logs" | "sesiones";
const ROL_LABELS: Record<Rol, string> = { ADMIN: "Administrador", ASESOR: "Asesor", TECNICO: "Operario" };
const TABS_AUDITORIA: ReadonlyArray<{ value: TabAuditoria; label: string }> = [
  { value: "logs", label: "Registro de cambios" },
  { value: "sesiones", label: "Sesiones y tiempo" },
];
const FILTROS_ACCION: ReadonlyArray<{ value: AccionAuditoria | "TODOS"; label: string }> = [
  { value: "TODOS", label: "Todos" },
  ...ACCIONES_AUDITORIA.filter(
    (a) => a !== "LOGIN" && a !== "LOGOUT" && a !== "ESTADO",
  ).map((accion) => ({
    value: accion,
    label: etiquetaAccion(accion),
  })),
];

function KpiGrid({ resumen }: { resumen: AuditoriaResumenDto }) {
  const kpis: ReadonlyArray<{ label: string; valor: string | number; detalle: string; icon: LucideIcon }> = [
    { label: "Usuarios en línea", valor: resumen.usuariosEnLinea, detalle: `${resumen.sesionesHoy} ${resumen.sesionesHoy === 1 ? "sesión hoy" : "sesiones hoy"}`, icon: Users },
    { label: "Tiempo promedio", valor: formatDuracion(resumen.tiempoPromedioMinutos), detalle: "Duración media de sesión", icon: Clock },
    { label: "Eventos hoy", valor: resumen.eventosHoy, detalle: "Movimientos registrados hoy", icon: Activity },
    { label: "Borrados y bajas", valor: resumen.eliminacionesRecientes, detalle: "Eliminaciones y archivos recientes", icon: Trash2 },
  ];
  return (
    <div className="grid shrink-0 gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {kpis.map(({ label, valor, detalle, icon: Icon }, index) => (
        <Card
          key={label}
          className="transition-[opacity,transform] duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] starting:translate-y-1.5 starting:opacity-0 motion-reduce:starting:translate-y-0"
          style={{ transitionDelay: `${index * 35}ms` }}
        >
          <CardContent className="p-4 sm:p-4"><div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <p className="text-xs font-medium text-muted-foreground">{label}</p>
              <p className="mt-1.5 text-2xl font-semibold tracking-[-0.02em] text-foreground tabular-nums xl:text-3xl">{valor}</p>
              <p className="mt-1 text-xs text-muted-foreground tabular-nums">{detalle}</p>
            </div>
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-surface-subtle text-primary"><Icon className="h-4 w-4" aria-hidden="true" /></span>
          </div></CardContent>
        </Card>
      ))}
    </div>
  );
}

function KpiCardsSkeleton() {
  return (
    <div className="grid shrink-0 gap-4 sm:grid-cols-2 xl:grid-cols-4" aria-hidden="true">
      {[0, 1, 2, 3].map((index) => (
        <Card key={index}><CardContent className="p-4 sm:p-4"><div className="flex items-start justify-between gap-3">
          <div className="space-y-2.5"><Skeleton className="h-4 w-28" /><Skeleton className="h-8 w-16" /><Skeleton className="h-3.5 w-24" /></div>
          <Skeleton className="h-9 w-9 shrink-0 rounded-xl" />
        </div></CardContent></Card>
      ))}
    </div>
  );
}

export function AuditoriaPage() {
  const searchId = useId();
  const rolSelectId = useId();
  const moduloSelectId = useId();

  const [tab, setTab] = useState<TabAuditoria>("logs");
  const [busqueda, setBusqueda] = useState("");
  const [busquedaDebounced, setBusquedaDebounced] = useState("");
  const [rol, setRol] = useState<Rol | "TODOS">("TODOS");
  const [accion, setAccion] = useState<AccionAuditoria | "TODOS">("TODOS");
  const [modulo, setModulo] = useState<ModuloAuditoria | "TODOS">("TODOS");
  const [soloActivas, setSoloActivas] = useState(false);
  const [logSeleccionado, setLogSeleccionado] = useState<LogAuditoriaDto | null>(null);

  useEffect(() => {
    const timer = setTimeout(() => setBusquedaDebounced(busqueda), 200);
    return () => clearTimeout(timer);
  }, [busqueda]);

  const filtros = useMemo<FiltrosAuditoria>(
    () => ({
      q: busquedaDebounced.trim() || undefined,
      rol,
      accion: tab === "logs" ? accion : "TODOS",
      modulo: tab === "logs" ? modulo : "TODOS",
      soloActivas: tab === "sesiones" ? soloActivas : false,
    }),
    [busquedaDebounced, rol, accion, modulo, soloActivas, tab],
  );

  const { data, isLoading, isError, error, refetch } = useAuditoria(filtros);
  const logs = data?.logs ?? [];
  const sesiones = data?.sesiones ?? [];
  const hayFiltrosLogs = busqueda.trim().length > 0 || rol !== "TODOS" || accion !== "TODOS" || modulo !== "TODOS";
  const hayFiltrosSesiones = busqueda.trim().length > 0 || rol !== "TODOS" || soloActivas;
  const hayFiltrosActivos = tab === "logs" ? hayFiltrosLogs : hayFiltrosSesiones;
  const itemsVisiblesCount = tab === "logs" ? logs.length : sesiones.length;

  const subtitulo = isLoading
    ? "Consultando actividad reciente y sesiones"
    : !isError && data
      ? tab === "logs"
        ? `${logs.length} ${logs.length === 1 ? "evento registrado" : "eventos registrados"}`
        : `${sesiones.length} ${sesiones.length === 1 ? "sesión registrada" : "sesiones registradas"}`
      : "Trazabilidad de cambios y tiempo en el sistema";

  const errorMessage = error instanceof ApiError
    ? error.message
    : "No pudimos cargar el monitoreo y auditoría. Revisa tu conexión e intenta de nuevo.";

  function limpiarFiltros() {
    setBusqueda("");
    setBusquedaDebounced("");
    setRol("TODOS");
    if (tab === "logs") {
      setAccion("TODOS");
      setModulo("TODOS");
      return;
    }
    setSoloActivas(false);
  }

  return (
    <section className="flex min-h-0 flex-1 flex-col gap-4 md:h-full md:overflow-hidden">
      <header className="flex shrink-0 flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="min-w-0">
          <h1 className="text-2xl font-semibold tracking-[-0.02em] text-foreground sm:text-[28px]">Monitoreo y auditoría</h1>
          <p className="mt-0.5 text-sm text-muted-foreground tabular-nums">{subtitulo}</p>
        </div>
        <div role="tablist" aria-label="Vistas de auditoría" className="relative grid w-full grid-cols-2 items-center rounded-xl border border-border bg-surface-subtle/70 p-1 sm:inline-grid sm:w-auto">
          {TABS_AUDITORIA.map((opcion) => {
            const activo = tab === opcion.value;
            return (
              <button
                key={opcion.value}
                type="button"
                role="tab"
                aria-selected={activo}
                onClick={() => setTab(opcion.value)}
                onKeyDown={(e) => {
                  if (e.key === "ArrowRight" || e.key === "ArrowLeft") setTab(opcion.value === "logs" ? "sesiones" : "logs");
                }}
                className={cn(
                  "inline-flex h-8 cursor-pointer items-center justify-center rounded-lg px-3.5 text-xs font-medium whitespace-nowrap text-muted-foreground transition-[color,transform] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] active:scale-[0.97] [@media(hover:hover)_and_(pointer:fine)]:hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                  activo && "text-foreground",
                )}
              >{opcion.label}</button>
            );
          })}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-1 grid grid-cols-2 items-center transition-[clip-path] duration-250 ease-[cubic-bezier(0.77,0,0.175,1)] motion-reduce:transition-none"
            style={{ clipPath: tab === "logs" ? "inset(0 50% 0 0 round 0.5rem)" : "inset(0 0 0 50% round 0.5rem)" }}
          >
            {TABS_AUDITORIA.map((opcion) => (
              <span key={opcion.value} className="inline-flex h-8 items-center justify-center rounded-lg bg-card px-3.5 text-xs font-medium whitespace-nowrap text-foreground shadow-card">{opcion.label}</span>
            ))}
          </div>
        </div>
      </header>

      {isLoading ? <KpiCardsSkeleton /> : !isError && data ? <KpiGrid resumen={data.resumen} /> : null}

      <div className="shrink-0 space-y-2.5">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <div className="relative flex-1">
            <label htmlFor={searchId} className="sr-only">{tab === "logs" ? "Buscar eventos de auditoría" : "Buscar sesiones de usuario"}</label>
            <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
            <Input
              id={searchId}
              type="text"
              inputMode="search"
              value={busqueda}
              onChange={(e) => setBusqueda(e.target.value)}
              placeholder={tab === "logs" ? "Buscar por usuario, entidad o resumen..." : "Buscar por usuario, correo, dispositivo o IP..."}
              className={cn("pl-10", busqueda ? "pr-9" : "")}
            />
            {busqueda ? (
              <button
                type="button"
                aria-label="Limpiar búsqueda"
                onClick={() => { setBusqueda(""); setBusquedaDebounced(""); }}
                className="absolute top-1/2 right-2.5 -translate-y-1/2 cursor-pointer rounded-lg p-1 text-muted-foreground transition-[opacity,transform,background-color,color] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] starting:scale-95 starting:opacity-0 motion-reduce:starting:scale-100 active:scale-[0.97] [@media(hover:hover)_and_(pointer:fine)]:hover:bg-surface-subtle [@media(hover:hover)_and_(pointer:fine)]:hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <X className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            ) : null}
          </div>
          <div className="w-full sm:w-48">
            <label htmlFor={rolSelectId} className="sr-only">Filtrar por rol</label>
            <Select id={rolSelectId} value={rol} onChange={(e) => setRol(e.target.value as Rol | "TODOS")}>
              <option value="TODOS">Todos los roles</option>
              {ROLES.map((r) => (<option key={r} value={r}>{ROL_LABELS[r]}</option>))}
            </Select>
          </div>
          {tab === "logs" ? (
            <div className="w-full sm:w-48">
              <label htmlFor={moduloSelectId} className="sr-only">Filtrar por módulo</label>
              <Select id={moduloSelectId} value={modulo} onChange={(e) => setModulo(e.target.value as ModuloAuditoria | "TODOS")}>
                <option value="TODOS">Todos los módulos</option>
                {MODULOS_AUDITORIA.map((mod) => (<option key={mod} value={mod}>{etiquetaModulo(mod)}</option>))}
              </Select>
            </div>
          ) : (
            <button
              type="button"
              aria-pressed={soloActivas}
              onClick={() => setSoloActivas((prev) => !prev)}
              className={cn(
                "inline-flex h-10 cursor-pointer items-center justify-center gap-2 rounded-xl border px-3.5 text-sm font-medium whitespace-nowrap",
                "transition-[background-color,border-color,color,transform] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)]",
                "active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                soloActivas ? "border-success/30 bg-success-soft text-success" : "border-input bg-card text-foreground [@media(hover:hover)_and_(pointer:fine)]:hover:bg-surface-subtle",
              )}
            >
              <span className={cn("h-2 w-2 rounded-full transition-colors duration-150 ease-[cubic-bezier(0.23,1,0.32,1)]", soloActivas ? "bg-success" : "bg-muted-foreground")} aria-hidden="true" />
              <span>Solo en línea</span>
            </button>
          )}
        </div>
        {tab === "logs" ? (
          <div role="group" aria-label="Filtrar por acción" className="inline-flex flex-wrap items-center gap-0.5 rounded-xl border border-border bg-card p-1 shadow-xs">
            {FILTROS_ACCION.map((opcion) => {
              const activo = accion === opcion.value;
              return (
                <button
                  key={opcion.value}
                  type="button"
                  aria-pressed={activo}
                  onClick={() => setAccion(opcion.value)}
                  className={cn(
                    "cursor-pointer rounded-lg px-3 py-1.5 text-xs font-medium transition-[background-color,color,transform] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                    activo ? "bg-primary text-primary-foreground" : "text-muted-foreground [@media(hover:hover)_and_(pointer:fine)]:hover:bg-surface-subtle/60 [@media(hover:hover)_and_(pointer:fine)]:hover:text-foreground",
                  )}
                >{opcion.label}</button>
              );
            })}
          </div>
        ) : null}
      </div>

      <div
        key={tab}
        className="flex min-h-0 flex-1 flex-col overflow-hidden transition-[opacity,transform] duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] starting:translate-y-1 starting:opacity-0 motion-reduce:starting:translate-y-0"
      >
        {isLoading ? (
          tab === "logs" ? <TablaLogsSkeleton /> : <TablaSesionesSkeleton />
        ) : isError ? (
          <EstadoError mensaje={errorMessage} onReintentar={() => { void refetch(); }} />
        ) : itemsVisiblesCount === 0 && hayFiltrosActivos ? (
          <EstadoVacio
            icon={<SearchX className="h-5 w-5" aria-hidden="true" />}
            titulo="Sin coincidencias"
            descripcion="Prueba cambiando los términos de búsqueda o quitando los filtros."
            accion={<Button variant="outline" onClick={limpiarFiltros}>Limpiar filtros</Button>}
          />
        ) : itemsVisiblesCount === 0 ? (
          <EstadoVacio
            icon={<Activity className="h-5 w-5" aria-hidden="true" />}
            titulo={tab === "logs" ? "Aún no hay eventos registrados" : "Aún no hay sesiones registradas"}
            descripcion={tab === "logs" ? "Cuando el equipo cree, edite o cambie registros, verás aquí cada movimiento." : "Cuando el equipo inicie sesión en el panel o en campo, verás aquí su actividad."}
          />
        ) : tab === "logs" ? (
          <TablaLogs items={logs} onVerDetalle={setLogSeleccionado} />
        ) : (
          <TablaSesiones items={sesiones} />
        )}
      </div>

      <ModalDetalleLog log={logSeleccionado} onClose={() => setLogSeleccionado(null)} />
    </section>
  );
}

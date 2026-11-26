"use client";

import { useEffect, useMemo, useState } from "react";
import { Activity, SearchX } from "lucide-react";
import type { AccionAuditoria, FiltrosAuditoria, ModuloAuditoria } from "../../contracts";
import { useAuditoria } from "../hooks/use-auditoria";
import { BarraFiltrosAuditoria } from "../components/barra-filtros-auditoria";
import {
  KpiCardsAuditoriaSkeleton,
  ResumenKpisAuditoria,
} from "../components/resumen-kpis-auditoria";
import { TablaLogs, TablaLogsSkeleton } from "../components/tabla-logs";
import { TablaSesiones, TablaSesionesSkeleton } from "../components/tabla-sesiones";
import type { Rol } from "@/shared/application/actor";
import { ApiError } from "@/shared/presentation/api-client";
import { Button } from "@/shared/presentation/ui/button";
import { EstadoError } from "@/shared/presentation/ui/estado-error";
import { EstadoVacio } from "@/shared/presentation/ui/estado-vacio";
import { cn } from "@/shared/presentation/ui/utils";

type TabAuditoria = "logs" | "sesiones";

const TABS_AUDITORIA: ReadonlyArray<{ value: TabAuditoria; label: string }> = [
  { value: "logs", label: "Registro de cambios" },
  { value: "sesiones", label: "Sesiones y tiempo" },
];

export function AuditoriaPage() {
  const [tab, setTab] = useState<TabAuditoria>("logs");
  const [busqueda, setBusqueda] = useState("");
  const [busquedaDebounced, setBusquedaDebounced] = useState("");
  const [rol, setRol] = useState<Rol | "TODOS">("TODOS");
  const [accion, setAccion] = useState<AccionAuditoria | "TODOS">("TODOS");
  const [modulo, setModulo] = useState<ModuloAuditoria | "TODOS">("TODOS");
  const [soloActivas, setSoloActivas] = useState(false);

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

  const { data, isLoading, isPlaceholderData, isError, error, refetch } = useAuditoria(filtros);
  const logs = data?.logs ?? [];
  const sesiones = data?.sesiones ?? [];
  const hayFiltrosLogs =
    busqueda.trim().length > 0 || rol !== "TODOS" || accion !== "TODOS" || modulo !== "TODOS";
  const hayFiltrosSesiones = busqueda.trim().length > 0 || rol !== "TODOS" || soloActivas;
  const hayFiltrosActivos = tab === "logs" ? hayFiltrosLogs : hayFiltrosSesiones;
  const itemsVisiblesCount = tab === "logs" ? logs.length : sesiones.length;

  const errorMessage =
    error instanceof ApiError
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
          <h1 className="text-2xl font-semibold tracking-[-0.02em] text-foreground sm:text-[28px]">
            Monitoreo y auditoría
          </h1>
          <p className="mt-0.5 text-sm text-muted-foreground">
            {isLoading ? (
              "Consultando actividad reciente y sesiones"
            ) : !isError && data ? (
              tab === "logs" ? (
                <>
                  <span className="font-medium text-foreground tabular-nums">{logs.length}</span>{" "}
                  {logs.length === 1 ? "evento registrado" : "eventos registrados"}
                </>
              ) : (
                <>
                  <span className="font-medium text-foreground tabular-nums">
                    {sesiones.length}
                  </span>{" "}
                  {sesiones.length === 1 ? "sesión registrada" : "sesiones registradas"}
                </>
              )
            ) : (
              "Trazabilidad de cambios y tiempo en el sistema"
            )}
          </p>
        </div>

        <div
          role="tablist"
          aria-label="Vistas de auditoría"
          className="relative grid w-full grid-cols-2 items-center rounded-xl border border-border bg-surface-subtle/70 p-1 sm:inline-grid sm:w-auto"
        >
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
                  if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
                    setTab(opcion.value === "logs" ? "sesiones" : "logs");
                  }
                }}
                className={cn(
                  "inline-flex h-8 cursor-pointer items-center justify-center rounded-lg px-3.5 text-xs font-medium whitespace-nowrap text-muted-foreground transition-[color,transform] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] active:scale-[0.97] [@media(hover:hover)_and_(pointer:fine)]:hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                  activo && "text-foreground",
                )}
              >
                {opcion.label}
              </button>
            );
          })}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-1 grid grid-cols-2 items-center transition-[clip-path] duration-250 ease-[cubic-bezier(0.77,0,0.175,1)] motion-reduce:transition-none"
            style={{
              clipPath:
                tab === "logs"
                  ? "inset(0 50% 0 0 round 0.5rem)"
                  : "inset(0 0 0 50% round 0.5rem)",
            }}
          >
            {TABS_AUDITORIA.map((opcion) => (
              <span
                key={opcion.value}
                className="inline-flex h-8 items-center justify-center rounded-lg bg-card px-3.5 text-xs font-medium whitespace-nowrap text-foreground shadow-card"
              >
                {opcion.label}
              </span>
            ))}
          </div>
        </div>
      </header>

      {isLoading ? (
        <KpiCardsAuditoriaSkeleton />
      ) : !isError && data ? (
        <ResumenKpisAuditoria resumen={data.resumen} />
      ) : null}

      <BarraFiltrosAuditoria
        tab={tab}
        busqueda={busqueda}
        onBusquedaChange={setBusqueda}
        onLimpiarBusqueda={() => {
          setBusqueda("");
          setBusquedaDebounced("");
        }}
        rol={rol}
        onRolChange={setRol}
        modulo={modulo}
        onModuloChange={setModulo}
        accion={accion}
        onAccionChange={setAccion}
        soloActivas={soloActivas}
        onToggleSoloActivas={() => setSoloActivas((prev) => !prev)}
      />

      <div
        key={tab}
        className={cn(
          "flex min-h-0 flex-1 flex-col overflow-hidden transition-[opacity,transform] duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] starting:translate-y-1 starting:opacity-0 motion-reduce:starting:translate-y-0",
          isPlaceholderData && "opacity-65",
        )}
      >
        {isLoading ? (
          tab === "logs" ? (
            <TablaLogsSkeleton />
          ) : (
            <TablaSesionesSkeleton />
          )
        ) : isError ? (
          <EstadoError
            mensaje={errorMessage}
            onReintentar={() => {
              void refetch();
            }}
          />
        ) : itemsVisiblesCount === 0 && hayFiltrosActivos ? (
          <EstadoVacio
            icon={<SearchX className="size-5" aria-hidden="true" />}
            titulo="Sin coincidencias"
            descripcion="Prueba cambiando los términos de búsqueda o quitando los filtros."
            accion={
              <Button variant="outline" onClick={limpiarFiltros}>
                Limpiar filtros
              </Button>
            }
          />
        ) : itemsVisiblesCount === 0 ? (
          <EstadoVacio
            icon={<Activity className="size-5" aria-hidden="true" />}
            titulo={tab === "logs" ? "Aún no hay eventos registrados" : "Aún no hay sesiones registradas"}
            descripcion={
              tab === "logs"
                ? "Cuando el equipo cree, edite o cambie registros, verás aquí cada movimiento."
                : "Cuando el equipo inicie sesión en el panel o en campo, verás aquí su actividad."
            }
          />
        ) : tab === "logs" ? (
          <TablaLogs items={logs} />
        ) : (
          <TablaSesiones items={sesiones} />
        )}
      </div>
    </section>
  );
}

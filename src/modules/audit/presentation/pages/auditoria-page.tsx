"use client";

import { useEffect, useMemo, useState } from "react";
import { Activity, SearchX } from "lucide-react";
import type { AccionAuditoria, FiltrosAuditoria, ModuloAuditoria } from "../../contracts";
import { useAuditoria } from "../hooks/use-auditoria";
import {
  BarraFiltrosLogs,
  BarraFiltrosSesiones,
} from "../components/barra-filtros-auditoria";
import { pluralizar } from "../components/formato-detalle-log";
import {
  KpiCardsAuditoriaSkeleton,
  ResumenKpisAuditoria,
} from "../components/resumen-kpis-auditoria";
import { TablaLogs, TablaLogsSkeleton } from "../components/tabla-logs";
import { TablaSesiones, TablaSesionesSkeleton } from "../components/tabla-sesiones";
import { Tabs } from "../components/tabs-auditoria";
import type { Rol } from "@/shared/application/actor";
import { ApiError } from "@/shared/presentation/api-client";
import { Button } from "@/shared/presentation/ui/button";
import { EstadoError } from "@/shared/presentation/ui/estado-error";
import { EstadoVacio } from "@/shared/presentation/ui/estado-vacio";
import { cn } from "@/shared/presentation/ui/utils";

type TabAuditoria = "logs" | "sesiones";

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
    <Tabs.Root value={tab} onValueChange={setTab}>
      <section className="flex min-h-0 flex-1 flex-col gap-4 md:h-full md:overflow-hidden">
        <header className="flex shrink-0 flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div className="min-w-0">
            <h1 className="text-2xl font-semibold tracking-[-0.02em] text-foreground sm:text-[28px]">
              Monitoreo y auditoría
            </h1>
            <p className="mt-0.5 text-sm text-muted-foreground tabular-nums">
              {isLoading
                ? "Consultando actividad reciente y sesiones"
                : !isError && data
                  ? tab === "logs"
                    ? pluralizar(logs.length, "evento registrado", "eventos registrados")
                    : pluralizar(sesiones.length, "sesión registrada", "sesiones registradas")
                  : "Trazabilidad de cambios y tiempo en el sistema"}
            </p>
          </div>

          <Tabs.List label="Vistas de auditoría">
            <Tabs.Trigger value="logs">Registro de cambios</Tabs.Trigger>
            <Tabs.Trigger value="sesiones">Sesiones y tiempo</Tabs.Trigger>
          </Tabs.List>
        </header>

        {isLoading ? (
          <KpiCardsAuditoriaSkeleton />
        ) : !isError && data ? (
          <ResumenKpisAuditoria resumen={data.resumen} />
        ) : null}

        {tab === "logs" ? (
          <BarraFiltrosLogs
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
            hayFiltros={hayFiltrosLogs}
            onLimpiarTodo={limpiarFiltros}
          />
        ) : (
          <BarraFiltrosSesiones
            busqueda={busqueda}
            onBusquedaChange={setBusqueda}
            onLimpiarBusqueda={() => {
              setBusqueda("");
              setBusquedaDebounced("");
            }}
            rol={rol}
            onRolChange={setRol}
            soloActivas={soloActivas}
            onToggleSoloActivas={() => setSoloActivas((prev) => !prev)}
            hayFiltros={hayFiltrosSesiones}
            onLimpiarTodo={limpiarFiltros}
          />
        )}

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
        ) : (
          <>
            <Tabs.Content
              value="logs"
              className={cn(
                "flex min-h-0 flex-1 flex-col transition-opacity duration-150 md:overflow-hidden",
                isPlaceholderData && "opacity-65",
              )}
            >
              <TablaLogs items={logs} />
            </Tabs.Content>

            <Tabs.Content
              value="sesiones"
              className={cn(
                "flex min-h-0 flex-1 flex-col transition-opacity duration-150 md:overflow-hidden",
                isPlaceholderData && "opacity-65",
              )}
            >
              <TablaSesiones items={sesiones} />
            </Tabs.Content>
          </>
        )}
      </section>
    </Tabs.Root>
  );
}

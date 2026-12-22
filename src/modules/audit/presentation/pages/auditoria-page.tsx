"use client";

import { Activity, SearchX } from "lucide-react";
import {
  useLogsAuditoria,
  useResumenAuditoria,
  useUsuariosConSesiones,
} from "../hooks/use-auditoria";
import { useFiltrosAuditoria } from "../hooks/use-filtros-auditoria";
import { paginaDeRegreso } from "../pagina-valida";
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
import { ApiError } from "@/shared/presentation/api-client";
import { Button } from "@/shared/presentation/ui/button";
import { EstadoError } from "@/shared/presentation/ui/estado-error";
import { EstadoVacio } from "@/shared/presentation/ui/estado-vacio";
import { cn } from "@/shared/presentation/ui/utils";

export function AuditoriaPage() {
  const f = useFiltrosAuditoria();
  const { tab, pagina, setPagina, limpiarFiltros } = f;
  const resumen = useResumenAuditoria();
  const logs = useLogsAuditoria(f.filtrosLogs, pagina, tab === "logs");
  const usuarios = useUsuariosConSesiones(f.filtrosSesiones, pagina, tab === "sesiones");
  const { data, isPending, isPlaceholderData, isError, error, refetch } =
    tab === "logs" ? logs : usuarios;

  // Si la página ya no existe se pide la última válida; ajustar aquí evita mostrar un vacío falso.
  const regreso = isPlaceholderData ? null : paginaDeRegreso(data);
  if (regreso !== null && regreso !== pagina) setPagina(regreso);

  const total = data?.total ?? 0;
  const cargando = isPending || (total > 0 && data?.items.length === 0);

  const errorMessage =
    error instanceof ApiError
      ? error.message
      : "No pudimos cargar el monitoreo y auditoría. Revisa tu conexión e intenta de nuevo.";

  return (
    <Tabs.Root value={tab} onValueChange={f.setTab}>
      <section className="flex min-h-0 flex-1 flex-col gap-4 md:h-full md:overflow-hidden">
        <header className="flex shrink-0 flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div className="min-w-0">
            <h1 className="text-2xl font-semibold tracking-[-0.02em] text-foreground sm:text-[28px]">
              Monitoreo y auditoría
            </h1>
            <p className="mt-0.5 text-sm text-muted-foreground tabular-nums">
              {cargando
                ? "Consultando actividad reciente y sesiones"
                : !isError && data
                  ? tab === "logs"
                    ? pluralizar(total, "evento registrado", "eventos registrados")
                    : pluralizar(total, "usuario con sesiones", "usuarios con sesiones")
                  : "Trazabilidad de cambios y tiempo en el sistema"}
            </p>
          </div>

          <Tabs.List label="Vistas de auditoría">
            <Tabs.Trigger value="logs">Registro de cambios</Tabs.Trigger>
            <Tabs.Trigger value="sesiones">Sesiones y tiempo</Tabs.Trigger>
          </Tabs.List>
        </header>

        {resumen.isPending ? (
          <KpiCardsAuditoriaSkeleton />
        ) : resumen.data ? (
          <ResumenKpisAuditoria resumen={resumen.data} />
        ) : null}

        {tab === "logs" ? (
          <BarraFiltrosLogs
            busqueda={f.busqueda}
            onBusquedaChange={f.setBusqueda}
            onLimpiarBusqueda={f.limpiarBusqueda}
            rol={f.rol}
            onRolChange={f.setRol}
            modulo={f.modulo}
            onModuloChange={f.setModulo}
            accion={f.accion}
            onAccionChange={f.setAccion}
            hayFiltros={f.hayFiltros}
            onLimpiarTodo={limpiarFiltros}
          />
        ) : (
          <BarraFiltrosSesiones
            busqueda={f.busqueda}
            onBusquedaChange={f.setBusqueda}
            onLimpiarBusqueda={f.limpiarBusqueda}
            rol={f.rol}
            onRolChange={f.setRol}
            soloActivas={f.soloActivas}
            onToggleSoloActivas={() => f.setSoloActivas(!f.soloActivas)}
            hayFiltros={f.hayFiltros}
            onLimpiarTodo={limpiarFiltros}
          />
        )}

        {cargando ? (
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
        ) : total === 0 && f.hayFiltros ? (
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
        ) : total === 0 ? (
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
              {logs.data ? <TablaLogs lista={logs.data} onPaginaChange={setPagina} /> : null}
            </Tabs.Content>

            <Tabs.Content
              value="sesiones"
              className={cn(
                "flex min-h-0 flex-1 flex-col transition-opacity duration-150 md:overflow-hidden",
                isPlaceholderData && "opacity-65",
              )}
            >
              {usuarios.data ? (
                <TablaSesiones
                  lista={usuarios.data}
                  filtros={f.filtrosSesiones}
                  onPaginaChange={setPagina}
                />
              ) : null}
            </Tabs.Content>
          </>
        )}
      </section>
    </Tabs.Root>
  );
}

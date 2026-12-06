"use client";

import { RefreshCw } from "lucide-react";
import { ApiError } from "@/shared/presentation/api-client";
import { formatFechaLarga } from "@/shared/presentation/format";
import { EstadoError } from "@/shared/presentation/ui/estado-error";
import { AgendaHoy } from "../components/agenda-hoy";
import { AlertasPanel } from "../components/alertas-panel";
import { OrdenesPorEstado } from "../components/ordenes-por-estado";
import { PulsoOperativoHoy } from "../components/pulso-operativo-hoy";
import { ResumenHistoricoStrip } from "../components/resumen-historico-strip";
import { ResumenProvider, useResumenContext } from "../components/resumen-provider";
import { ResumenSkeleton } from "../components/resumen-skeleton";
import { ServiciosTop } from "../components/servicios-top";
import { ActionButton, Separator, Spinner } from "../components/ui-primitivos-dashboard";
import { useResumen } from "../hooks/use-resumen";
import { capitalizarOracion } from "../lib/formato-resumen";

function ResumenWorkspace() {
  const {
    meta: { hoyHeadingId, historicoHeadingId },
  } = useResumenContext();

  return (
    <div className="flex flex-col gap-6">
      <section aria-labelledby={hoyHeadingId} className="flex flex-col gap-5">
        <PulsoOperativoHoy />
        <div className="grid items-stretch gap-5 lg:grid-cols-[minmax(0,1fr)_360px] xl:grid-cols-[minmax(0,1fr)_390px]">
          <AgendaHoy />
          <AlertasPanel />
        </div>
      </section>

      <Separator />

      <section aria-labelledby={historicoHeadingId} className="flex flex-col gap-4">
        <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
          <h2
            id={historicoHeadingId}
            className="text-base font-semibold tracking-[-0.01em] text-foreground"
          >
            Acumulado histórico
          </h2>
          <p className="text-xs text-muted-foreground">
            Todo lo registrado desde la primera orden
          </p>
        </div>

        <ResumenHistoricoStrip />

        <div className="grid gap-5 lg:grid-cols-2">
          <OrdenesPorEstado />
          <ServiciosTop />
        </div>
      </section>
    </div>
  );
}

export function ResumenPage() {
  const { data, isLoading, isFetching, isError, error, refetch } = useResumen();

  const subtitulo = data
    ? capitalizarOracion(formatFechaLarga(data.hoy.fecha))
    : "Operación del día y acumulado histórico";

  const errorMensaje =
    error instanceof ApiError && error.message
      ? error.message
      : error instanceof Error && error.message
        ? error.message
        : "Revisa tu conexión e intenta de nuevo.";

  return (
    <div className="table-scroll overscroll-contain flex min-h-0 w-full max-w-7xl flex-1 flex-col gap-6 pb-8 md:h-full md:overflow-y-auto md:pr-1">
      <header className="flex shrink-0 flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="min-w-0">
          <h1 className="text-2xl font-semibold tracking-[-0.02em] text-foreground sm:text-[28px]">
            Resumen
          </h1>
          <p className="mt-0.5 text-sm text-muted-foreground">{subtitulo}</p>
        </div>

        {data ? (
          <ActionButton
            type="button"
            variant="outline"
            size="sm"
            disabled={isFetching}
            onClick={() => {
              void refetch();
            }}
            className="w-full sm:w-auto"
          >
            {isFetching ? (
              <Spinner data-icon="inline-start" />
            ) : (
              <RefreshCw data-icon="inline-start" aria-hidden="true" />
            )}
            <span>{isFetching ? "Actualizando..." : "Actualizar"}</span>
          </ActionButton>
        ) : null}
      </header>

      {isLoading ? (
        <ResumenSkeleton />
      ) : isError ? (
        <EstadoError
          mensaje={errorMensaje}
          onReintentar={() => {
            void refetch();
          }}
        />
      ) : data ? (
        <ResumenProvider resumen={data}>
          <ResumenWorkspace />
        </ResumenProvider>
      ) : null}
    </div>
  );
}

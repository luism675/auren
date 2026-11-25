"use client";

import { useId, useMemo, useState } from "react";
import Link from "next/link";
import { Calendar, ChevronLeft, ChevronRight, Clock, Plus } from "lucide-react";
import type { EstadoOrden, FiltrosOrdenes, OrdenListaDto } from "../../contracts";
import { useOrdenes, useTecnicosActivos } from "../hooks/use-ordenes";
import {
  CalendarioGrid,
  CalendarioSkeleton,
  ESTADO_META,
  dateFromBogotaParts,
  getBogotaDayKey,
  getWeekStartBogota,
  parseBogotaDayKey,
} from "../components/calendario-grid";
import { ModalDetalleCita } from "../components/modal-detalle-cita";
import { Button, buttonVariants } from "@/shared/presentation/ui/button";
import { EstadoError } from "@/shared/presentation/ui/estado-error";
import { EstadoVacio } from "@/shared/presentation/ui/estado-vacio";
import { Select } from "@/shared/presentation/ui/select";
import { cn } from "@/shared/presentation/ui/utils";

const ESTADOS_LEYENDA: readonly EstadoOrden[] = [
  "POR_CONFIRMAR",
  "CONFIRMADA",
  "EN_EJECUCION",
  "COMPLETADA",
  "REPROGRAMADA",
  "CANCELADA",
];

const monthLongFmt = new Intl.DateTimeFormat("es-CO", {
  month: "long",
  timeZone: "America/Bogota",
});
const monthShortFmt = new Intl.DateTimeFormat("es-CO", {
  month: "short",
  timeZone: "America/Bogota",
});

function formatPeriodoLabel(vista: "semana" | "mes", fechaReferencia: Date): string {
  if (vista === "mes") {
    const { year } = parseBogotaDayKey(getBogotaDayKey(fechaReferencia));
    const mes = monthLongFmt.format(fechaReferencia);
    return `${mes.charAt(0).toUpperCase()}${mes.slice(1)} ${year}`;
  }
  const startDate = getWeekStartBogota(fechaReferencia);
  const start = parseBogotaDayKey(getBogotaDayKey(startDate));
  const endDate = dateFromBogotaParts(start.year, start.month, start.day + 6);
  const end = parseBogotaDayKey(getBogotaDayKey(endDate));
  const startMonth = monthShortFmt.format(startDate).replace(/\.$/, "");
  const endMonth = monthShortFmt.format(endDate).replace(/\.$/, "");

  if (start.year !== end.year) {
    return `${start.day} ${startMonth} ${start.year} – ${end.day} ${endMonth} ${end.year}`;
  }
  if (start.month !== end.month) {
    return `${start.day} ${startMonth} – ${end.day} ${endMonth} ${end.year}`;
  }
  return `${start.day} – ${end.day} ${endMonth} ${end.year}`;
}

export function CalendarioPage() {
  const tecnicoSelectId = useId();
  const [vista, setVista] = useState<"semana" | "mes">("mes");
  const [fechaReferencia, setFechaReferencia] = useState<Date>(() => new Date());
  const [tecnicoId, setTecnicoId] = useState("");
  const [ordenSeleccionada, setOrdenSeleccionada] = useState<OrdenListaDto | null>(null);

  const filtros = useMemo<FiltrosOrdenes>(
    () => ({ tecnicoId: tecnicoId || undefined }),
    [tecnicoId],
  );
  const { data, isLoading, isError, error, refetch } = useOrdenes(filtros);
  const { data: tecnicos = [] } = useTecnicosActivos();

  const sinProgramarCount = useMemo(
    () => (data?.items ?? []).filter((o) => o.fechaProgramada === null).length,
    [data],
  );

  function moverPeriodo(delta: -1 | 1) {
    const { year, month, day } = parseBogotaDayKey(getBogotaDayKey(fechaReferencia));
    if (vista === "semana") {
      setFechaReferencia(dateFromBogotaParts(year, month, day + delta * 7));
      return;
    }
    const targetFirst = new Date(Date.UTC(year, month - 1 + delta, 1, 17, 0, 0));
    const targetYear = targetFirst.getUTCFullYear();
    const targetMonth = targetFirst.getUTCMonth() + 1;
    const maxDay = new Date(Date.UTC(targetYear, targetMonth, 0)).getUTCDate();
    setFechaReferencia(dateFromBogotaParts(targetYear, targetMonth, Math.min(day, maxDay)));
  }

  const periodoLabel = formatPeriodoLabel(vista, fechaReferencia);
  const errorMensaje =
    error instanceof Error && error.message
      ? error.message
      : "Revisa tu conexión e intenta de nuevo.";

  return (
    <div className="flex min-h-0 flex-1 flex-col gap-4 md:h-full md:overflow-hidden">
      <header className="flex shrink-0 flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-[-0.02em] text-foreground sm:text-[28px]">
            Calendario
          </h1>
          <p className="mt-0.5 text-sm font-medium tabular-nums text-muted-foreground">
            {periodoLabel}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="inline-flex items-center rounded-xl border border-input bg-card p-1">
            <button
              type="button"
              onClick={() => moverPeriodo(-1)}
              aria-label={vista === "semana" ? "Semana anterior" : "Mes anterior"}
              className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg text-foreground transition-[background-color,transform] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] hover:bg-surface-subtle active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <ChevronLeft className="h-4 w-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => setFechaReferencia(new Date())}
              className="inline-flex h-8 cursor-pointer items-center rounded-lg px-2.5 text-xs font-medium text-foreground transition-[background-color,transform] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] hover:bg-surface-subtle active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              Hoy
            </button>
            <button
              type="button"
              onClick={() => moverPeriodo(1)}
              aria-label={vista === "semana" ? "Semana siguiente" : "Mes siguiente"}
              className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg text-foreground transition-[background-color,transform] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] hover:bg-surface-subtle active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <ChevronRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>

          <div
            role="group"
            aria-label="Vista del calendario"
            className="inline-flex items-center rounded-xl border border-border bg-surface-subtle/70 p-1"
          >
            {(["semana", "mes"] as const).map((opcion) => {
              const activo = vista === opcion;
              return (
                <button
                  key={opcion}
                  type="button"
                  aria-pressed={activo}
                  onClick={() => setVista(opcion)}
                  className={cn(
                    "inline-flex h-8 cursor-pointer items-center rounded-lg px-3 text-xs font-medium",
                    "transition-[background-color,color,transform] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)]",
                    "active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                    activo
                      ? "bg-card text-foreground shadow-card"
                      : "text-muted-foreground hover:text-foreground",
                  )}
                >
                  {opcion === "semana" ? "Semana" : "Mes"}
                </button>
              );
            })}
          </div>

          <div className="w-full sm:w-52">
            <label htmlFor={tecnicoSelectId} className="sr-only">
              Filtrar por técnico
            </label>
            <Select
              id={tecnicoSelectId}
              value={tecnicoId}
              onChange={(e) => setTecnicoId(e.target.value)}
            >
              <option value="">Todos los técnicos</option>
              <option value="SIN_ASIGNAR">Sin asignar</option>
              {tecnicos.map((tecnico) => (
                <option key={tecnico.id} value={tecnico.id}>
                  {`${tecnico.nombre} ${tecnico.apellido}`.trim()}
                </option>
              ))}
            </Select>
          </div>

          <Link href="/citas/nueva" className={buttonVariants({ variant: "primary" })}>
            <Plus className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>Nueva cita</span>
          </Link>
        </div>
      </header>

      <div className="flex shrink-0 flex-wrap items-center justify-between gap-2.5">
        <ul aria-label="Estados de cita" className="flex flex-wrap items-center gap-x-3.5 gap-y-1.5">
          {ESTADOS_LEYENDA.map((estado) => {
            const meta = ESTADO_META[estado];
            return (
              <li key={estado} className="inline-flex items-center gap-1.5 text-xs text-muted-foreground">
                <span className={cn("h-2 w-2 rounded-full", meta.dotClass)} aria-hidden="true" />
                <span>{meta.label}</span>
              </li>
            );
          })}
        </ul>

        {!isLoading && !isError && sinProgramarCount > 0 ? (
          <Link
            href="/citas"
            className="inline-flex items-center gap-1.5 rounded-full border border-border bg-card px-3 py-1 text-xs font-medium text-muted-foreground transition-[background-color,color] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] hover:bg-surface-subtle hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <Clock className="h-3.5 w-3.5 text-warning" aria-hidden="true" />
            <span className="tabular-nums">{sinProgramarCount} sin programar · Ver en Citas</span>
          </Link>
        ) : null}
      </div>

      <div className="flex min-h-0 flex-1 flex-col overflow-hidden">
        {isLoading ? (
          <CalendarioSkeleton vista={vista} />
        ) : isError ? (
          <EstadoError mensaje={errorMensaje} onReintentar={() => void refetch()} />
        ) : data && data.items.length === 0 ? (
          tecnicoId ? (
            <EstadoVacio
              icon={<Calendar className="h-5 w-5" aria-hidden="true" />}
              titulo="Sin citas para este técnico"
              descripcion="No hay citas registradas con el filtro actual. Prueba con otro técnico."
              accion={
                <Button variant="outline" onClick={() => setTecnicoId("")}>
                  Ver todos los técnicos
                </Button>
              }
            />
          ) : (
            <EstadoVacio
              icon={<Calendar className="h-5 w-5" aria-hidden="true" />}
              titulo="Aún no hay citas"
              descripcion="Agenda la primera visita de fumigación para comenzar a organizar el calendario."
              accion={
                <Link href="/citas/nueva" className={buttonVariants({ variant: "primary" })}>
                  <Plus className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>Nueva cita</span>
                </Link>
              }
            />
          )
        ) : data ? (
          <CalendarioGrid
            vista={vista}
            fechaReferencia={fechaReferencia}
            ordenes={data.items}
            onSelectOrden={setOrdenSeleccionada}
          />
        ) : null}
      </div>

      <ModalDetalleCita orden={ordenSeleccionada} onClose={() => setOrdenSeleccionada(null)} />
    </div>
  );
}

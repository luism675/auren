"use client";

import { useEffect, useId, useMemo, useState, type ReactNode } from "react";
import { Receipt, Search, Wallet, X } from "lucide-react";
import { METODOS_PAGO, type CajaResumenDto, type EstadoCaja, type FiltrosCaja, type MetodoPago, type MovimientoCajaDto } from "../../contracts";
import { useCobros } from "../hooks/use-cobros";
import { etiquetaMetodoPago } from "../components/badge-estado-cobro";
import { ModalDetalleMovimiento } from "../components/modal-detalle-movimiento";
import { ModalRegistrarPago } from "../components/modal-registrar-pago";
import { TablaCaja, TablaCajaSkeleton } from "../components/tabla-caja";
import { formatCop } from "@/shared/presentation/format";
import { Button } from "@/shared/presentation/ui/button";
import { Card, CardContent } from "@/shared/presentation/ui/card";
import { EstadoError } from "@/shared/presentation/ui/estado-error";
import { EstadoVacio } from "@/shared/presentation/ui/estado-vacio";
import { Input } from "@/shared/presentation/ui/input";
import { Select } from "@/shared/presentation/ui/select";
import { Skeleton } from "@/shared/presentation/ui/skeleton";
import { cn } from "@/shared/presentation/ui/utils";

const METODOS_RESUMEN: readonly MetodoPago[] = ["EFECTIVO", "TRANSFERENCIA", "TARJETA"];

const FILTROS_ESTADO: ReadonlyArray<{ value: EstadoCaja | "TODOS"; label: string }> = [
  { value: "TODOS", label: "Todos" },
  { value: "PENDIENTE", label: "Por cobrar" },
  { value: "PARCIAL", label: "Parciales" },
  { value: "PAGADO", label: "En caja" },
  { value: "COTIZADO", label: "Solo cotizado" },
];

function contarEstado(resumen: CajaResumenDto | undefined, estado: EstadoCaja | "TODOS"): number | null {
  if (!resumen) return null;
  if (estado === "TODOS") {
    return resumen.enCajaCount + resumen.parciales + resumen.porCobrarCount + resumen.soloCotizadoCount;
  }
  if (estado === "PAGADO") return resumen.enCajaCount;
  if (estado === "PARCIAL") return resumen.parciales;
  if (estado === "PENDIENTE") return resumen.porCobrarCount;
  return resumen.soloCotizadoCount;
}

function KpiCard({ etiqueta, valor, children }: { etiqueta: string; valor: string; children: ReactNode }) {
  return (
    <Card>
      <CardContent className="p-5 sm:p-5">
        <p className="text-xs font-medium text-muted-foreground">{etiqueta}</p>
        <p className="mt-2 text-2xl font-semibold tracking-[-0.02em] tabular-nums text-foreground sm:text-[28px]">{valor}</p>
        {children}
      </CardContent>
    </Card>
  );
}

function ContabilidadKpiSkeletons() {
  return (
    <div className="grid shrink-0 gap-4 sm:grid-cols-2 xl:grid-cols-4" aria-hidden="true">
      {[0, 1, 2, 3].map((idx) => (
        <Card key={idx}>
          <CardContent className="p-5 sm:p-5">
            <Skeleton className="h-3.5 w-32" />
            <Skeleton className="mt-2.5 h-8 w-28" />
            <Skeleton className="mt-3 h-4 w-full" />
          </CardContent>
        </Card>
      ))}
    </div>
  );
}

function ContabilidadKpis({ resumen }: { resumen: CajaResumenDto }) {
  const total = resumen.totalProyectado;
  const pctCajaRaw = total > 0 ? (resumen.enCaja / total) * 100 : 0;
  const pctCobrarRaw = total > 0 ? (resumen.porCobrar / total) * 100 : 0;
  const pctCotizadoRaw = total > 0 ? (resumen.soloCotizado / total) * 100 : 0;
  const pctCaja = Math.round(pctCajaRaw);
  const pctCobrar = Math.round(pctCobrarRaw);
  const pctCotizado = total > 0 ? Math.max(0, 100 - pctCaja - pctCobrar) : 0;

  const segmentos = [
    { label: "caja", pct: pctCaja, raw: pctCajaRaw, color: "bg-success" },
    { label: "por cobrar", pct: pctCobrar, raw: pctCobrarRaw, color: "bg-warning" },
    { label: "cotizado", pct: pctCotizado, raw: pctCotizadoRaw, color: "bg-info" },
  ] as const;

  return (
    <section aria-label="Resumen de contabilidad y caja" className="grid shrink-0 gap-4 sm:grid-cols-2 xl:grid-cols-4">
      <KpiCard etiqueta="En caja (cobrados)" valor={formatCop(resumen.enCaja)}>
        <div className="mt-3 flex flex-wrap gap-1.5">
          {METODOS_RESUMEN.map((m) => {
            const monto = resumen.porMetodo.find((item) => item.metodo === m)?.total ?? 0;
            return (
              <span key={m} className="inline-flex items-center gap-1 rounded-lg bg-surface-subtle/75 px-2 py-0.5 text-[11px] font-medium tabular-nums text-foreground">
                <span className="text-muted-foreground">{etiquetaMetodoPago(m)}:</span>
                <span>{formatCop(monto)}</span>
              </span>
            );
          })}
        </div>
      </KpiCard>

      <KpiCard etiqueta="Por cobrar (pendientes)" valor={formatCop(resumen.porCobrar)}>
        <p className="mt-3 text-xs tabular-nums text-muted-foreground">
          {resumen.porCobrarCount} sin abono · {resumen.parciales} con pago parcial
        </p>
      </KpiCard>

      <KpiCard etiqueta="Solo cotizados" valor={formatCop(resumen.soloCotizado)}>
        <p className="mt-3 text-xs tabular-nums text-muted-foreground">
          {resumen.soloCotizadoCount} {resumen.soloCotizadoCount === 1 ? "cita programada o por confirmar" : "citas programadas o por confirmar"}
        </p>
      </KpiCard>

      <KpiCard etiqueta="Proyección total" valor={formatCop(resumen.totalProyectado)}>
        <div className="mt-3 space-y-1.5">
          <div
            role="img"
            aria-label={`Distribución proyectada: ${pctCaja}% en caja, ${pctCobrar}% por cobrar, ${pctCotizado}% cotizado`}
            className="flex h-2 w-full overflow-hidden rounded-full bg-surface-subtle"
          >
            {segmentos.map((seg) => (seg.raw > 0 ? <span key={seg.label} className={cn("h-full", seg.color)} style={{ width: `${seg.raw}%` }} /> : null))}
          </div>
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] tabular-nums text-muted-foreground">
            {segmentos.map((seg) => (
              <span key={seg.label} className="inline-flex items-center gap-1">
                <span className={cn("h-1.5 w-1.5 rounded-full", seg.color)} aria-hidden="true" />
                <span>{seg.pct}% {seg.label}</span>
              </span>
            ))}
          </div>
        </div>
      </KpiCard>
    </section>
  );
}

export function ContabilidadPage() {
  const searchInputId = useId();
  const metodoSelectId = useId();
  const [busqueda, setBusqueda] = useState("");
  const [busquedaDebounced, setBusquedaDebounced] = useState("");
  const [estadoCaja, setEstadoCaja] = useState<EstadoCaja | "TODOS">("TODOS");
  const [metodo, setMetodo] = useState<MetodoPago | "TODOS">("TODOS");
  const [movimientoPago, setMovimientoPago] = useState<MovimientoCajaDto | null>(null);
  const [movimientoDetalle, setMovimientoDetalle] = useState<MovimientoCajaDto | null>(null);

  useEffect(() => {
    const timer = setTimeout(() => setBusquedaDebounced(busqueda), 200);
    return () => clearTimeout(timer);
  }, [busqueda]);

  const filtros = useMemo<FiltrosCaja>(() => ({ q: busquedaDebounced.trim() || undefined, estadoCaja, metodo }), [busquedaDebounced, estadoCaja, metodo]);
  const hayFiltros = Boolean(filtros.q || (filtros.estadoCaja && filtros.estadoCaja !== "TODOS") || (filtros.metodo && filtros.metodo !== "TODOS"));

  const { data, isLoading, isError, error, refetch } = useCobros(filtros);
  const movimientoDetalleActivo = useMemo(
    () => (movimientoDetalle ? (data?.items.find((item) => item.id === movimientoDetalle.id) ?? movimientoDetalle) : null),
    [data?.items, movimientoDetalle],
  );

  function limpiarFiltros() {
    setBusqueda("");
    setBusquedaDebounced("");
    setEstadoCaja("TODOS");
    setMetodo("TODOS");
  }

  const errorMensaje = error instanceof Error && error.message ? error.message : "Revisa tu conexión e intenta de nuevo.";

  return (
    <div className="flex min-h-0 flex-1 flex-col gap-4 md:h-full md:overflow-hidden">
      <div className="shrink-0">
        <h1 className="text-2xl font-semibold tracking-[-0.02em] text-foreground sm:text-[28px]">Contabilidad y caja</h1>
        <p className="mt-0.5 text-sm text-muted-foreground">Control de ingresos cobrados, cartera pendiente y servicios cotizados</p>
      </div>

      {isLoading ? <ContabilidadKpiSkeletons /> : !isError && data ? <ContabilidadKpis resumen={data.resumen} /> : null}

      <section aria-label="Filtros de movimientos" className="shrink-0 space-y-3">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <div className="relative flex-1">
            <label htmlFor={searchInputId} className="sr-only">Buscar movimientos de caja</label>
            <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
            <Input
              id={searchInputId}
              value={busqueda}
              onChange={(e) => setBusqueda(e.target.value)}
              placeholder="Buscar por #orden, cliente, servicio, factura o referencia..."
              className={cn("pl-10", busqueda ? "pr-10" : "")}
            />
            {busqueda ? (
              <button
                type="button"
                aria-label="Limpiar búsqueda"
                onClick={() => {
                  setBusqueda("");
                  setBusquedaDebounced("");
                }}
                className="absolute top-1/2 right-1.5 flex h-7 w-7 -translate-y-1/2 cursor-pointer items-center justify-center rounded-lg text-muted-foreground transition-colors duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] hover:bg-surface-subtle hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <X className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            ) : null}
          </div>

          <div className="w-full sm:w-56">
            <label htmlFor={metodoSelectId} className="sr-only">Filtrar por método de pago</label>
            <Select id={metodoSelectId} value={metodo} onChange={(e) => setMetodo(e.target.value as MetodoPago | "TODOS")}>
              <option value="TODOS">Todos los métodos</option>
              {METODOS_PAGO.map((m) => <option key={m} value={m}>{etiquetaMetodoPago(m)}</option>)}
            </Select>
          </div>
        </div>

        <div role="group" aria-label="Filtrar por estado en caja" className="flex flex-wrap items-center gap-1.5">
          {FILTROS_ESTADO.map((opcion) => {
            const activo = estadoCaja === opcion.value;
            const cantidad = contarEstado(data?.resumen, opcion.value);
            return (
              <button
                key={opcion.value}
                type="button"
                aria-pressed={activo}
                onClick={() => setEstadoCaja(opcion.value)}
                className={cn(
                  "inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-full border px-3 text-xs font-medium",
                  "transition-[background-color,border-color,color,transform] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)]",
                  "active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                  activo ? "border-primary bg-primary text-primary-foreground" : "border-border bg-card text-muted-foreground hover:bg-surface-subtle hover:text-foreground",
                )}
              >
                <span>{opcion.label}</span>
                {cantidad !== null ? (
                  <span className={cn("rounded-full px-1.5 py-0.5 text-[11px] leading-none tabular-nums", activo ? "bg-primary-foreground/20 text-primary-foreground" : "bg-surface-subtle text-foreground")}>
                    {cantidad}
                  </span>
                ) : null}
              </button>
            );
          })}
        </div>
      </section>

      <div className="flex min-h-0 flex-1 flex-col overflow-hidden">
        {isLoading ? (
          <TablaCajaSkeleton />
        ) : isError ? (
          <EstadoError mensaje={errorMensaje} onReintentar={() => void refetch()} />
        ) : data && data.items.length === 0 ? (
          hayFiltros ? (
            <EstadoVacio
              icon={<Receipt className="h-5 w-5" aria-hidden="true" />}
              titulo="Sin movimientos con esos filtros"
              descripcion="Ajusta la búsqueda, el estado de caja o el método de pago seleccionado."
              accion={<Button variant="outline" onClick={limpiarFiltros}>Limpiar filtros</Button>}
            />
          ) : (
            <EstadoVacio
              icon={<Wallet className="h-5 w-5" aria-hidden="true" />}
              titulo="Aún no hay movimientos en caja"
              descripcion="Cuando existan servicios cotizados, finalizados por cobrar o pagos registrados aparecerán aquí."
            />
          )
        ) : data ? (
          <TablaCaja items={data.items} onRegistrarPago={setMovimientoPago} onVerDetalle={setMovimientoDetalle} />
        ) : null}
      </div>

      <ModalRegistrarPago movimiento={movimientoPago} onClose={() => setMovimientoPago(null)} />
      <ModalDetalleMovimiento
        movimiento={movimientoDetalleActivo}
        onClose={() => setMovimientoDetalle(null)}
        onPasarAPago={(m) => {
          setMovimientoDetalle(null);
          setMovimientoPago(m);
        }}
      />
    </div>
  );
}

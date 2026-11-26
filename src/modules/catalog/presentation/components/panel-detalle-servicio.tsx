"use client";

import { useState } from "react";
import {
  ArrowLeft,
  CalendarClock,
  Check,
  CircleDollarSign,
  FileText,
  Pencil,
  Power,
  ShieldCheck,
  Wrench,
  X,
} from "lucide-react";
import type { ServicioDto } from "../../contracts";
import { formatRangoM2 } from "@/shared/presentation/format";
import { Badge } from "@/shared/presentation/ui/badge";
import { Button } from "@/shared/presentation/ui/button";
import { Card } from "@/shared/presentation/ui/card";
import { cn } from "@/shared/presentation/ui/utils";
import {
  CertificadoBadge,
  EstadoServicioBadge,
  textoRefuerzo,
} from "./celdas-servicio";
import { FormularioEditarServicio } from "./formulario-editar-servicio";

interface PanelDetalleServicioProps {
  servicio: ServicioDto;
  iniciarEnEdicion?: boolean;
  onEditandoChange?: (editando: boolean) => void;
  onToggleActivo: (s: ServicioDto) => void;
  onClose: () => void;
}

function ContenidoDetalleServicio({
  servicio,
  iniciarEnEdicion = false,
  onEditandoChange,
  onToggleActivo,
  onClose,
}: PanelDetalleServicioProps) {
  const [editando, setEditando] = useState(iniciarEnEdicion);
  const [modoCambiado, setModoCambiado] = useState(false);

  const tarifaTexto = formatRangoM2(servicio.precioMinM2, servicio.precioMaxM2);
  const refuerzoTexto = textoRefuerzo(servicio.frecuenciaRefuerzoDias);
  const tieneTarifa = servicio.precioMinM2 !== null || servicio.precioMaxM2 !== null;

  function cambiarModoEdicion(next: boolean) {
    setModoCambiado(true);
    setEditando(next);
    onEditandoChange?.(next);
  }

  const swapClass = modoCambiado
    ? "transition-[opacity,transform] duration-160 ease-[cubic-bezier(0.23,1,0.32,1)] starting:translate-y-1 starting:opacity-0 motion-reduce:starting:translate-y-0"
    : "";

  const reglasOperativas = [
    tieneTarifa
      ? `Sugiere automáticamente una cotización entre ${tarifaTexto} según el área (m²) de la sede.`
      : "Sin tarifa base por m²; el valor se cotiza manualmente al agendar la orden.",
    servicio.frecuenciaRefuerzoDias !== null
      ? `Programa seguimiento de retención cada ${servicio.frecuenciaRefuerzoDias} días después del servicio.`
      : "No genera recordatorios automáticos de renovación en retención.",
    servicio.requiereCertificado
      ? "Al completar la orden habilita la emisión del certificado sanitario en PDF."
      : "El certificado sanitario es opcional y no bloquea el cierre de la orden.",
  ];

  return (
    <>
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-border bg-[color-mix(in_oklab,var(--surface-subtle)_50%,var(--card))] px-5 py-4">
        <div className="flex min-w-0 flex-1 items-center gap-3">
          <Button
            type="button"
            variant="ghost"
            size="icon"
            aria-label="Volver al catálogo de servicios"
            onClick={onClose}
            className="shrink-0 md:hidden"
          >
            <ArrowLeft className="size-4" aria-hidden="true" />
          </Button>
          <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-surface-subtle text-primary">
            <Wrench className="size-4.5" aria-hidden="true" />
          </span>
          <div className="flex min-w-0 flex-1 flex-col gap-1">
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="min-w-0 text-base leading-snug font-semibold text-foreground wrap-anywhere">
                {servicio.nombre}
              </h3>
              <EstadoServicioBadge activo={servicio.activo} />
              <CertificadoBadge requiere={servicio.requiereCertificado} />
              {editando ? <Badge variant="info">Editando</Badge> : null}
            </div>
            <p className="truncate text-xs text-muted-foreground tabular-nums">
              {tarifaTexto} · {refuerzoTexto}
            </p>
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-1.5">
          {!editando ? (
            <>
              <Button
                type="button"
                variant="primary"
                size="sm"
                onClick={() => cambiarModoEdicion(true)}
              >
                <Pencil className="size-3.5 shrink-0" aria-hidden="true" />
                <span>Editar</span>
              </Button>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                aria-label={`${servicio.activo ? "Desactivar" : "Activar"} ${servicio.nombre}`}
                title={servicio.activo ? "Desactivar servicio" : "Activar servicio"}
                onClick={() => onToggleActivo(servicio)}
                className={cn(
                  servicio.activo
                    ? "text-muted-foreground [@media(hover:hover)_and_(pointer:fine)]:hover:bg-destructive-soft/40 [@media(hover:hover)_and_(pointer:fine)]:hover:text-destructive"
                    : "text-success [@media(hover:hover)_and_(pointer:fine)]:hover:bg-success-soft/50 [@media(hover:hover)_and_(pointer:fine)]:hover:text-success",
                )}
              >
                <Power className="size-4" aria-hidden="true" />
              </Button>
            </>
          ) : null}
          <Button
            type="button"
            variant="ghost"
            size="icon"
            aria-label="Cerrar detalle del servicio"
            onClick={onClose}
            className="hidden md:inline-flex"
          >
            <X className="size-4" aria-hidden="true" />
          </Button>
        </div>
      </div>

      {editando ? (
        <div key="edit" className={cn("flex min-h-0 flex-1 flex-col", swapClass)}>
          <FormularioEditarServicio
            servicio={servicio}
            onCancelar={() => cambiarModoEdicion(false)}
            onGuardado={() => cambiarModoEdicion(false)}
          />
        </div>
      ) : (
        <div key="view" className={cn("flex min-h-0 flex-1 flex-col", swapClass)}>
          <dl className="grid grid-cols-1 gap-2.5 border-b border-border px-5 py-3 sm:grid-cols-2 xl:grid-cols-3">
            <div className="flex min-w-0 flex-col gap-1 rounded-xl border border-border bg-surface-subtle/40 px-3 py-2">
              <dt className="flex items-center gap-1.5 text-[11px] font-medium text-muted-foreground">
                <CircleDollarSign className="size-3 shrink-0" aria-hidden="true" />
                <span>Tarifa por m²</span>
              </dt>
              <dd
                className={cn(
                  "text-sm font-semibold tabular-nums",
                  tieneTarifa ? "text-foreground" : "text-muted-foreground",
                )}
              >
                {tarifaTexto}
              </dd>
            </div>

            <div className="flex min-w-0 flex-col gap-1 rounded-xl border border-border bg-surface-subtle/40 px-3 py-2">
              <dt className="flex items-center gap-1.5 text-[11px] font-medium text-muted-foreground">
                <CalendarClock className="size-3 shrink-0" aria-hidden="true" />
                <span>Refuerzo sugerido</span>
              </dt>
              <dd className="text-sm font-semibold text-foreground tabular-nums">
                {refuerzoTexto}
              </dd>
            </div>

            <div className="flex min-w-0 flex-col gap-1 rounded-xl border border-border bg-surface-subtle/40 px-3 py-2 sm:col-span-2 xl:col-span-1">
              <dt className="flex items-center gap-1.5 text-[11px] font-medium text-muted-foreground">
                <ShieldCheck className="size-3 shrink-0" aria-hidden="true" />
                <span>Certificado sanitario</span>
              </dt>
              <dd className="text-sm font-semibold text-foreground">
                {servicio.requiereCertificado ? "Obligatorio al finalizar" : "Opcional"}
              </dd>
            </div>
          </dl>

          <div className="table-scroll flex min-h-0 flex-1 flex-col gap-4 overflow-auto px-5 py-4">
            <section className="flex flex-col gap-2 rounded-xl border border-border bg-card p-4">
              <div className="flex items-center gap-2">
                <FileText className="size-4 shrink-0 text-primary" aria-hidden="true" />
                <h4 className="text-sm font-semibold text-foreground">Descripción del tratamiento</h4>
              </div>
              <p
                className={cn(
                  "text-sm leading-relaxed wrap-anywhere",
                  servicio.descripcion ? "text-foreground/90" : "text-muted-foreground",
                )}
              >
                {servicio.descripcion ??
                  "Sin descripción registrada. Edita este servicio para detallar el alcance, plagas objetivo o recomendaciones previas."}
              </p>
            </section>

            <section className="flex flex-col gap-3 rounded-xl border border-border bg-surface-subtle/30 p-4">
              <h4 className="text-sm font-semibold text-foreground">Comportamiento operativo</h4>
              <ul className="flex flex-col gap-2">
                {reglasOperativas.map((regla) => (
                  <li key={regla} className="flex items-start gap-2 text-xs leading-relaxed text-foreground">
                    <Check className="mt-0.5 size-3.5 shrink-0 text-primary" aria-hidden="true" />
                    <span>{regla}</span>
                  </li>
                ))}
              </ul>
              <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border/80 pt-2.5 text-xs">
                <span className="text-muted-foreground">
                  {servicio.activo
                    ? "Disponible al agendar nuevas citas."
                    : "Oculto para nuevas citas; conserva su historial."}
                </span>
                <button
                  type="button"
                  onClick={() => onToggleActivo(servicio)}
                  className={cn(
                    "cursor-pointer rounded-lg px-2 py-1 text-xs font-medium transition-[background-color,color,transform] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                    servicio.activo
                      ? "text-destructive [@media(hover:hover)_and_(pointer:fine)]:hover:bg-destructive-soft/50"
                      : "text-success [@media(hover:hover)_and_(pointer:fine)]:hover:bg-success-soft/60",
                  )}
                >
                  {servicio.activo ? "Desactivar servicio" : "Activar servicio"}
                </button>
              </div>
            </section>
          </div>
        </div>
      )}
    </>
  );
}

export function PanelDetalleServicio({
  servicio,
  iniciarEnEdicion = false,
  ...props
}: PanelDetalleServicioProps) {
  return (
    <Card className="flex min-w-0 flex-1 flex-col overflow-hidden transition-[opacity,transform] duration-220 ease-[cubic-bezier(0.23,1,0.32,1)] starting:translate-x-4 starting:opacity-0 motion-reduce:starting:translate-x-0 md:h-full md:min-h-0">
      <ContenidoDetalleServicio
        key={`${servicio.id}:${iniciarEnEdicion ? "edit" : "view"}`}
        servicio={servicio}
        iniciarEnEdicion={iniciarEnEdicion}
        {...props}
      />
    </Card>
  );
}

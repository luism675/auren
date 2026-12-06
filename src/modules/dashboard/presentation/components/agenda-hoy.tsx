"use client";

import Link from "next/link";
import { ArrowRight, CalendarCheck, MapPin, SearchX, UserX } from "lucide-react";
import { BadgeEstadoOrden } from "@/modules/workorders/ui";
import type { OrdenDelDia } from "../../contracts";
import { buttonVariants } from "@/shared/presentation/ui/button";
import { Card, CardContent, CardDescription, CardTitle } from "@/shared/presentation/ui/card";
import { cn } from "@/shared/presentation/ui/utils";
import { formatEntero, pluralizar, requiereTecnico } from "../lib/formato-resumen";
import { useResumenContext, type FiltroAgenda } from "./resumen-provider";
import {
  ActionButton,
  CardAction,
  CardFooter,
  CardHeaderBar,
  CardHeaderRow,
  CardTitleGroup,
} from "./ui-primitivos-dashboard";
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "./ui-empty-dashboard";
import { ToggleGroup, ToggleGroupItem } from "./ui-toggle-dashboard";

const OPCIONES_FILTRO: ReadonlyArray<{ value: FiltroAgenda; label: string }> = [
  { value: "TODAS", label: "Todas" },
  { value: "ACTIVAS", label: "Activas" },
  { value: "SIN_TECNICO", label: "Sin técnico" },
  { value: "COMPLETADAS", label: "Finalizadas" },
];

function FilaAgenda({ orden }: { orden: OrdenDelDia }) {
  const sinTecnicoPendiente = !orden.tecnicoNombre && requiereTecnico(orden.estado);

  return (
    <li>
      <Link
        href="/citas"
        className={cn(
          "grid grid-cols-[minmax(0,1fr)_auto] items-start gap-x-3 gap-y-2 px-5 py-3.5 sm:flex sm:items-center sm:gap-3 sm:px-6",
          "transition-colors duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] motion-reduce:transition-none",
          "[@media(hover:hover)_and_(pointer:fine)]:hover:bg-surface-subtle/50",
          "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring",
        )}
      >
        <div className="order-1 flex items-baseline gap-2 sm:w-14 sm:shrink-0 sm:flex-col sm:gap-0.5">
          <span className="text-sm font-semibold tabular-nums text-foreground">
            {orden.hora || "--:--"}
          </span>
          <span className="text-xs tabular-nums text-muted-foreground">
            #{orden.numero}
          </span>
        </div>

        <div className="order-3 col-span-2 flex min-w-0 flex-col gap-1 sm:order-2 sm:flex-1">
          <span dir="auto" className="truncate text-sm font-medium text-foreground">
            {orden.clienteNombre}
          </span>
          <div className="flex flex-wrap items-center gap-x-3 gap-y-0.5 text-xs text-muted-foreground">
            <span className="truncate">{orden.servicioNombre}</span>
            <span className="inline-flex min-w-0 items-center gap-1">
              <MapPin className="size-3 shrink-0" aria-hidden="true" />
              <span className="truncate">{orden.municipio}</span>
            </span>
          </div>
        </div>

        <div className="order-2 flex shrink-0 flex-col items-end gap-1.5 justify-self-end text-right sm:order-3">
          <BadgeEstadoOrden estado={orden.estado} />
          {orden.tecnicoNombre ? (
            <span className="max-w-36 truncate text-xs text-muted-foreground">
              {orden.tecnicoNombre}
            </span>
          ) : sinTecnicoPendiente ? (
            <span className="inline-flex items-center gap-1 text-xs font-medium text-foreground">
              <UserX className="size-3 shrink-0 text-warning" aria-hidden="true" />
              <span>Sin técnico</span>
            </span>
          ) : (
            <span className="text-xs text-muted-foreground">Sin asignar</span>
          )}
        </div>
      </Link>
    </li>
  );
}

function AgendaSinCitas() {
  return (
    <Empty>
      <EmptyHeader>
        <EmptyMedia variant="icon">
          <CalendarCheck aria-hidden="true" />
        </EmptyMedia>
        <EmptyTitle>Sin servicios programados para hoy</EmptyTitle>
        <EmptyDescription>
          No hay visitas agendadas para la fecha en curso. Programa una nueva cita cuando esté confirmada.
        </EmptyDescription>
      </EmptyHeader>
      <EmptyContent>
        <Link
          href="/citas/nueva"
          className={cn(buttonVariants({ variant: "outline", size: "sm" }))}
        >
          Programar cita
        </Link>
      </EmptyContent>
    </Empty>
  );
}

function AgendaSinCoincidencias({ onVerTodas }: { onVerTodas: () => void }) {
  return (
    <Empty>
      <EmptyHeader>
        <EmptyMedia variant="icon">
          <SearchX aria-hidden="true" />
        </EmptyMedia>
        <EmptyTitle>Sin visitas en este filtro</EmptyTitle>
        <EmptyDescription>
          Ninguna visita de la agenda de hoy coincide con el estado seleccionado.
        </EmptyDescription>
      </EmptyHeader>
      <EmptyContent>
        <ActionButton type="button" variant="outline" size="sm" onClick={onVerTodas}>
          Ver toda la agenda
        </ActionButton>
      </EmptyContent>
    </Empty>
  );
}

export function AgendaHoy() {
  const {
    state: { resumen, filtroAgenda, agendaFiltrada, conteosAgenda },
    actions: { setFiltroAgenda },
  } = useResumenContext();

  const totalAgenda = resumen.hoy.agenda.length;

  return (
    <Card className="flex flex-col overflow-hidden">
      <CardHeaderBar>
        <CardHeaderRow>
          <CardTitleGroup>
            <CardTitle>Agenda de hoy</CardTitle>
            <CardDescription>
              {totalAgenda === 0
                ? "Despacho diario por hora de visita"
                : `${pluralizar(totalAgenda, "visita ordenada", "visitas ordenadas")} por hora de atención`}
            </CardDescription>
          </CardTitleGroup>

          <CardAction>
            <Link
              href="/citas"
              className={cn(
                buttonVariants({ variant: "ghost", size: "sm" }),
                "[&_svg:not([class*='size-'])]:size-3.5 [&_svg]:shrink-0",
              )}
            >
              <span>Ver citas</span>
              <ArrowRight data-icon="inline-end" aria-hidden="true" />
            </Link>
          </CardAction>
        </CardHeaderRow>

        {totalAgenda > 0 ? (
          <ToggleGroup
            label="Filtrar agenda de hoy"
            value={filtroAgenda}
            onValueChange={setFiltroAgenda}
            className="w-full sm:w-fit"
          >
            {OPCIONES_FILTRO.map((opcion) => (
              <ToggleGroupItem key={opcion.value} value={opcion.value}>
                <span>{opcion.label}</span>
                <span className="tabular-nums text-muted-foreground">
                  {formatEntero(conteosAgenda[opcion.value])}
                </span>
              </ToggleGroupItem>
            ))}
          </ToggleGroup>
        ) : null}
      </CardHeaderBar>

      {totalAgenda === 0 ? (
        <CardContent className="flex-1 p-5 sm:p-6">
          <AgendaSinCitas />
        </CardContent>
      ) : agendaFiltrada.length === 0 ? (
        <CardContent className="flex-1 p-5 sm:p-6">
          <AgendaSinCoincidencias onVerTodas={() => setFiltroAgenda("TODAS")} />
        </CardContent>
      ) : (
        <>
          <ul className="flex-1 divide-y divide-border">
            {agendaFiltrada.map((orden) => (
              <FilaAgenda key={orden.id} orden={orden} />
            ))}
          </ul>

          <CardFooter>
            <span className="tabular-nums">
              {pluralizar(agendaFiltrada.length, "visita mostrada", "visitas mostradas")}
            </span>
            <Link
              href="/calendario"
              className="font-medium text-primary [@media(hover:hover)_and_(pointer:fine)]:hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              Abrir calendario
            </Link>
          </CardFooter>
        </>
      )}
    </Card>
  );
}

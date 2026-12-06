"use client";

import Link from "next/link";
import {
  AlertTriangle,
  CheckCircle2,
  ChevronRight,
  Clock,
  Info,
  MessageSquare,
  UserX,
  Wallet,
} from "lucide-react";
import type { AlertaResumen } from "../../contracts";
import { formatCop } from "@/shared/presentation/format";
import { Badge, type BadgeProps } from "@/shared/presentation/ui/badge";
import { Card, CardContent, CardDescription, CardTitle } from "@/shared/presentation/ui/card";
import { cn } from "@/shared/presentation/ui/utils";
import { formatEntero, pluralizar } from "../lib/formato-resumen";
import { useResumenContext } from "./resumen-provider";
import { CardHeaderBar, CardTitleGroup } from "./ui-primitivos-dashboard";
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "./ui-empty-dashboard";

const TONO_ICONO_CLASES: Record<AlertaResumen["tono"], string> = {
  info: "bg-info-soft text-info",
  warning: "bg-warning-soft text-warning",
  destructive: "bg-destructive-soft text-destructive",
};

const BADGE_POR_TONO: Record<AlertaResumen["tono"], NonNullable<BadgeProps["variant"]>> = {
  info: "info",
  warning: "warning",
  destructive: "destructive",
};

function IconoAlerta({ alerta }: { alerta: AlertaResumen }) {
  const clase = cn(
    "flex size-9 shrink-0 items-center justify-center rounded-xl [&_svg]:size-4",
    TONO_ICONO_CLASES[alerta.tono],
  );

  switch (alerta.id) {
    case "cobros":
      return (
        <span className={clase} aria-hidden="true">
          <Wallet />
        </span>
      );
    case "por-vencer":
      return (
        <span className={clase} aria-hidden="true">
          <Clock />
        </span>
      );
    case "valoraciones":
      return (
        <span className={clase} aria-hidden="true">
          <MessageSquare />
        </span>
      );
    case "sin-tecnico":
      return (
        <span className={clase} aria-hidden="true">
          <UserX />
        </span>
      );
    default:
      return (
        <span className={clase} aria-hidden="true">
          {alerta.tono === "info" ? <Info /> : <AlertTriangle />}
        </span>
      );
  }
}

function FilaAlerta({ alerta }: { alerta: AlertaResumen }) {
  return (
    <li>
      <Link
        href={alerta.href}
        className={cn(
          "flex items-start gap-3 px-5 py-4 sm:px-6",
          "transition-colors duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] motion-reduce:transition-none",
          "[@media(hover:hover)_and_(pointer:fine)]:hover:bg-surface-subtle/50",
          "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring",
        )}
      >
        <IconoAlerta alerta={alerta} />

        <div className="flex min-w-0 flex-1 flex-col gap-1">
          <div className="flex items-center justify-between gap-2">
            <span className="truncate text-sm font-medium text-foreground">
              {alerta.titulo}
            </span>
            <Badge variant={BADGE_POR_TONO[alerta.tono]} className="shrink-0 tabular-nums">
              {formatEntero(alerta.cantidad)}
            </Badge>
          </div>

          <p className="text-xs leading-relaxed text-muted-foreground">
            {alerta.detalle}
          </p>

          <div className="mt-0.5 flex flex-wrap items-center justify-between gap-2">
            {alerta.monto !== null ? (
              <span className="text-xs font-semibold tabular-nums text-foreground">
                {formatCop(alerta.monto)}
              </span>
            ) : (
              <span />
            )}

            <span className="inline-flex items-center gap-1 text-xs font-medium text-primary">
              <span>{alerta.accion}</span>
              <ChevronRight className="size-3.5 shrink-0" aria-hidden="true" />
            </span>
          </div>
        </div>
      </Link>
    </li>
  );
}

export function AlertasPanel() {
  const {
    state: {
      resumen: { alertas },
    },
  } = useResumenContext();

  return (
    <Card className="flex flex-col overflow-hidden">
      <CardHeaderBar>
        <CardTitleGroup>
          <CardTitle>Pendientes de atención</CardTitle>
          <CardDescription>
            {alertas.length === 0
              ? "Sin novedades operativas"
              : `${pluralizar(alertas.length, "frente requiere", "frentes requieren")} seguimiento`}
          </CardDescription>
        </CardTitleGroup>
      </CardHeaderBar>

      {alertas.length === 0 ? (
        <CardContent className="flex-1 p-5 sm:p-6">
          <Empty>
            <EmptyHeader>
              <EmptyMedia variant="success">
                <CheckCircle2 aria-hidden="true" />
              </EmptyMedia>
              <EmptyTitle>Todo al día</EmptyTitle>
              <EmptyDescription>
                No hay cobros, valoraciones ni visitas sin técnico por gestionar.
              </EmptyDescription>
            </EmptyHeader>
          </Empty>
        </CardContent>
      ) : (
        <ul className="flex-1 divide-y divide-border">
          {alertas.map((alerta) => (
            <FilaAlerta key={alerta.id} alerta={alerta} />
          ))}
        </ul>
      )}
    </Card>
  );
}

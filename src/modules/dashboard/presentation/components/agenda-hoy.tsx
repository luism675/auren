import Link from "next/link";
import { ArrowRight, CalendarCheck } from "lucide-react";
import { BadgeEstadoOrden } from "@/modules/workorders/ui";
import type { OrdenDelDia } from "../mock/resumen-demo";
import { Card, CardContent, CardHeader, CardTitle } from "@/shared/presentation/ui/card";
import { cn } from "@/shared/presentation/ui/utils";

function FilaAgenda({ orden }: { orden: OrdenDelDia }) {
  return (
    <li>
      <Link
        href="/citas"
        className={cn(
          "flex items-center gap-3 rounded-xl px-3 py-2.5",
          "transition-colors duration-150 ease-[cubic-bezier(0.23,1,0.32,1)]",
          "hover:bg-surface-subtle/70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
        )}
      >
        <span className="w-12 shrink-0 text-sm font-semibold tabular-nums text-foreground">
          {orden.hora ?? "--:--"}
        </span>
        <span className="min-w-0 flex-1">
          <span className="block truncate text-sm font-medium text-foreground">
            {orden.clienteNombre}
          </span>
          <span className="block truncate text-xs text-muted-foreground">
            {orden.servicioNombre} · {orden.municipio}
          </span>
        </span>
        <span className="flex shrink-0 flex-col items-end gap-1">
          <BadgeEstadoOrden estado={orden.estado} />
          <span className="hidden text-[11px] text-muted-foreground sm:block">
            {orden.tecnicoNombre ?? "Sin técnico"}
          </span>
        </span>
      </Link>
    </li>
  );
}

export function AgendaHoy({ agenda }: { agenda: OrdenDelDia[] }) {
  return (
    <Card className="flex flex-col">
      <CardHeader className="flex-row items-center justify-between gap-3 space-y-0">
        <CardTitle>Agenda de hoy</CardTitle>
        <Link
          href="/citas"
          className="inline-flex items-center gap-1 text-xs font-medium text-primary hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          Ver citas
          <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
        </Link>
      </CardHeader>
      <CardContent className="flex-1">
        {agenda.length === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-border px-4 py-10 text-center">
            <CalendarCheck className="h-5 w-5 text-muted-foreground" aria-hidden="true" />
            <p className="mt-2 text-sm font-medium text-foreground">Sin servicios para hoy</p>
            <p className="mt-0.5 text-xs text-muted-foreground">
              No hay citas programadas para la fecha de hoy.
            </p>
          </div>
        ) : (
          <ul className="-mx-1 divide-y divide-border/70">
            {agenda.map((orden) => (
              <FilaAgenda key={orden.id} orden={orden} />
            ))}
          </ul>
        )}
      </CardContent>
    </Card>
  );
}

"use client";

import Link from "next/link";
import { ArrowUpRight, Receipt, RefreshCw } from "lucide-react";
import type { EstadoCaja } from "@/modules/billing/contracts";
import { formatCop } from "@/shared/presentation/format";
import { Badge, type BadgeProps } from "@/shared/presentation/ui/badge";
import { buttonVariants } from "@/shared/presentation/ui/button";
import { Skeleton } from "@/shared/presentation/ui/skeleton";
import { cn } from "@/shared/presentation/ui/utils";
import type { OrdenListaDto } from "../../contracts";
import { useCobroOrden } from "../hooks/use-ordenes";
import { ActionButton } from "./ui-primitivos-citas";

const CAJA_BADGE_CONFIG: Record<
  EstadoCaja,
  { label: string; variant: NonNullable<BadgeProps["variant"]> }
> = {
  PAGADO: { label: "En caja", variant: "success" },
  PARCIAL: { label: "Parcial", variant: "reprogrammed" },
  PENDIENTE: { label: "Por cobrar", variant: "warning" },
  COTIZADO: { label: "Por cobrar", variant: "neutral" },
};

export function ResumenCobroCita({ orden }: { orden: OrdenListaDto }) {
  const debeConsultar = orden.estado === "COMPLETADA" || orden.estadoPago !== "PENDIENTE";
  const cobroQuery = useCobroOrden(orden.id, debeConsultar);

  if (!debeConsultar) return null;

  return (
    <section className="flex flex-col gap-3">
      <div className="flex items-center justify-between gap-2">
        <h3 className="flex items-center gap-1.5 text-xs font-medium tracking-wide text-muted-foreground uppercase">
          <Receipt className="size-3.5 shrink-0" aria-hidden="true" />
          <span>Estado real en Contabilidad</span>
        </h3>
        <Link
          href="/contabilidad"
          className={cn(
            buttonVariants({ variant: "outline", size: "sm" }),
            "h-7 gap-1 px-2.5 text-xs",
          )}
        >
          <span>Gestionar cobro en Contabilidad</span>
          <ArrowUpRight className="size-3.5 shrink-0" aria-hidden="true" />
        </Link>
      </div>

      {cobroQuery.isLoading ? (
        <Skeleton className="h-20 w-full rounded-xl" />
      ) : cobroQuery.isError ? (
        <div className="flex items-center justify-between gap-3 rounded-xl border border-destructive/30 bg-destructive-soft/50 p-3.5 text-xs text-destructive">
          <span>No pudimos consultar el estado del cobro en caja.</span>
          <ActionButton
            type="button"
            variant="outline"
            size="sm"
            onClick={() => void cobroQuery.refetch()}
          >
            <RefreshCw aria-hidden="true" />
            <span>Reintentar</span>
          </ActionButton>
        </div>
      ) : cobroQuery.data ? (
        <div className="flex flex-col gap-2 rounded-xl border border-border bg-card p-3.5 text-sm">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <Badge variant={CAJA_BADGE_CONFIG[cobroQuery.data.estadoCaja].variant} dot>
              {CAJA_BADGE_CONFIG[cobroQuery.data.estadoCaja].label}
            </Badge>
            <span className="text-xs text-muted-foreground tabular-nums">
              Pagado: <strong className="text-foreground">{formatCop(cobroQuery.data.valorPagado)}</strong>
              {" · "}
              Saldo: <strong className="text-foreground">{formatCop(cobroQuery.data.saldoPendiente)}</strong>
            </span>
          </div>
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-muted-foreground">
            <span>
              Factura:{" "}
              <strong className="font-medium text-foreground">
                {cobroQuery.data.numeroFactura ?? "Sin factura"}
              </strong>
            </span>
            {cobroQuery.data.comprobantes.length > 0 ? (
              <span className="tabular-nums">
                {cobroQuery.data.comprobantes.length}{" "}
                {cobroQuery.data.comprobantes.length === 1 ? "comprobante" : "comprobantes"}
              </span>
            ) : null}
          </div>
        </div>
      ) : (
        <div className="rounded-xl border border-border bg-card p-3.5 text-xs text-muted-foreground">
          {orden.estado === "COMPLETADA"
            ? "Esta cita no tiene un cobro generado en caja todavía (verifica si tiene valor cotizado)."
            : "El cobro en caja se registra automáticamente al finalizar el servicio. Mientras tanto conserva el pago acordado en la cita."}
        </div>
      )}
    </section>
  );
}

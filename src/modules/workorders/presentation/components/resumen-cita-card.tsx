"use client";

import Link from "next/link";
import { formatCop } from "@/shared/presentation/format";
import { Button, buttonVariants } from "@/shared/presentation/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/shared/presentation/ui/card";
import { cn } from "@/shared/presentation/ui/utils";
import type { EstadoInicialOrden, EstadoPagoOrden, MetodoPagoOrden } from "../../contracts";
import { BadgeEstadoOrden } from "./badge-estado-orden";
import { BadgeEstadoPagoOrden, etiquetaMetodoPagoOrden } from "./etiquetas-pago-cita";

export interface FilaResumenCita {
  label: string;
  valor: string;
  tabular?: boolean;
  extra?: string;
}

export interface ResumenCitaCardProps {
  estadoInicial: EstadoInicialOrden;
  filas: FilaResumenCita[];
  valorCotizado: number | null;
  descuentoValor: number;
  cuponCodigo: string;
  metodoPagoAcordado: MetodoPagoOrden | null;
  estadoPago: EstadoPagoOrden;
  valorPagado: number;
  isPending: boolean;
}

export function ResumenCitaCard({
  estadoInicial,
  filas,
  valorCotizado,
  descuentoValor,
  cuponCodigo,
  metodoPagoAcordado,
  estadoPago,
  valorPagado,
  isPending,
}: ResumenCitaCardProps) {
  const totalFinal =
    valorCotizado !== null ? Math.max(0, valorCotizado - descuentoValor) : null;
  const pagadoEfectivo =
    estadoPago === "PAGADO" ? (totalFinal ?? 0) : estadoPago === "PARCIAL" ? valorPagado : 0;
  const saldo = totalFinal !== null ? Math.max(0, totalFinal - pagadoEfectivo) : null;

  return (
    <Card className="min-w-0 lg:sticky lg:top-0">
      <CardHeader className="flex-row flex-wrap items-center justify-between gap-2">
        <CardTitle>Resumen de la cita</CardTitle>
        <BadgeEstadoOrden estado={estadoInicial} />
      </CardHeader>
      <CardContent className="space-y-5">
        <dl className="space-y-3 text-sm">
          {filas.map((fila) => (
            <div key={fila.label} className="space-y-0.5 border-b border-border pb-2.5">
              <dt className="text-xs text-muted-foreground">{fila.label}</dt>
              <dd className={cn("font-medium text-foreground", fila.tabular && "tabular-nums")}>
                {fila.valor}
              </dd>
              {fila.extra ? (
                <dd className="text-xs font-medium text-success">{fila.extra}</dd>
              ) : null}
            </div>
          ))}

          {descuentoValor > 0 ? (
            <div className="space-y-1 border-b border-border pb-2.5 text-xs">
              <div className="flex items-center justify-between text-muted-foreground">
                <span>Subtotal</span>
                <span className="tabular-nums">{formatCop(valorCotizado)}</span>
              </div>
              <div className="flex items-center justify-between text-success">
                <span>
                  Descuento{cuponCodigo.trim() ? ` (${cuponCodigo.trim().toUpperCase()})` : ""}
                </span>
                <span className="tabular-nums">-{formatCop(descuentoValor)}</span>
              </div>
            </div>
          ) : null}

          <div className="space-y-2 border-b border-border pb-3">
            <div className="flex items-center justify-between gap-2">
              <dt className="text-xs text-muted-foreground">Pago</dt>
              <dd className="flex items-center gap-2">
                <BadgeEstadoPagoOrden estado={estadoPago} />
              </dd>
            </div>
            <div className="flex items-center justify-between text-xs text-muted-foreground">
              <span>Método</span>
              <span className="font-medium text-foreground">
                {etiquetaMetodoPagoOrden(metodoPagoAcordado)}
              </span>
            </div>
            {estadoPago === "PARCIAL" && totalFinal !== null ? (
              <div className="flex items-center justify-between text-xs text-muted-foreground tabular-nums">
                <span>Abonado: {formatCop(pagadoEfectivo)}</span>
                <span>Saldo: {formatCop(saldo)}</span>
              </div>
            ) : null}
          </div>

          <div className="flex items-baseline justify-between gap-3 pt-1">
            <dt className="text-xs text-muted-foreground">Total final</dt>
            <dd className="text-xl font-semibold tracking-[-0.02em] text-foreground tabular-nums">
              {formatCop(totalFinal)}
            </dd>
          </div>
        </dl>

        <div className="flex flex-col gap-2.5 pt-1">
          <Button type="submit" disabled={isPending} className="w-full">
            {isPending ? "Guardando..." : "Guardar cita"}
          </Button>
          <Link href="/citas" className={cn(buttonVariants({ variant: "outline" }), "w-full")}>
            Cancelar
          </Link>
        </div>
      </CardContent>
    </Card>
  );
}

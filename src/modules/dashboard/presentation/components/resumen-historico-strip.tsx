"use client";

import { formatCop } from "@/shared/presentation/format";
import { formatEntero, pluralizar } from "../lib/formato-resumen";
import { useResumenContext } from "./resumen-provider";
import { MetricaStrip } from "./ui-primitivos-dashboard";

export function ResumenHistoricoStrip() {
  const {
    state: {
      resumen: { total },
      pctCobroHistorico,
    },
  } = useResumenContext();

  return (
    <MetricaStrip.Root>
      <MetricaStrip.Item>
        <MetricaStrip.Label>Órdenes totales</MetricaStrip.Label>
        <MetricaStrip.Body>
          <MetricaStrip.Value>{formatEntero(total.ordenes)}</MetricaStrip.Value>
          <MetricaStrip.Detail>
            {`${formatEntero(total.finalizadas)} finalizadas, ${formatEntero(total.canceladas)} canceladas`}
          </MetricaStrip.Detail>
        </MetricaStrip.Body>
      </MetricaStrip.Item>

      <MetricaStrip.Item>
        <MetricaStrip.Label>Facturado</MetricaStrip.Label>
        <MetricaStrip.Body>
          <MetricaStrip.Value>{formatCop(total.valorCotizado)}</MetricaStrip.Value>
          <MetricaStrip.Detail>
            {`Ticket promedio ${formatCop(total.ticketPromedio)}`}
          </MetricaStrip.Detail>
        </MetricaStrip.Body>
      </MetricaStrip.Item>

      <MetricaStrip.Item>
        <MetricaStrip.Label>Cobrado</MetricaStrip.Label>
        <MetricaStrip.Body>
          <MetricaStrip.Value>{formatCop(total.cobrado)}</MetricaStrip.Value>
          <MetricaStrip.Detail>
            {`${pctCobroHistorico}% recaudado, ${total.tasaFinalizacion}% finalizadas`}
          </MetricaStrip.Detail>
        </MetricaStrip.Body>
      </MetricaStrip.Item>

      <MetricaStrip.Item>
        <MetricaStrip.Label>Por cobrar</MetricaStrip.Label>
        <MetricaStrip.Body>
          <MetricaStrip.Value>{formatCop(total.porCobrar)}</MetricaStrip.Value>
          <MetricaStrip.Detail>
            {pluralizar(total.clientesAtendidos, "cliente atendido", "clientes atendidos")}
          </MetricaStrip.Detail>
        </MetricaStrip.Body>
      </MetricaStrip.Item>
    </MetricaStrip.Root>
  );
}

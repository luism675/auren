import type { MovimientoCajaDto } from "../contracts";
import type { CobroSnapshot } from "../domain/charge";

export function aMovimientoCajaDto(snapshot: CobroSnapshot): MovimientoCajaDto {
  const abonos = snapshot.abonos ?? [];
  const comprobantes = snapshot.comprobantes ?? [];
  const metodosDistintos = new Set(abonos.map((a) => a.metodo));
  return {
    ...snapshot,
    abonos,
    comprobantes,
    esPagoMixto: metodosDistintos.size > 1,
    saldoPendiente: Math.max(0, snapshot.valor - snapshot.valorPagado),
  };
}

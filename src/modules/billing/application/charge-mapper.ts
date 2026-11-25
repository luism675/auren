import type { MovimientoCajaDto } from "../contracts";
import type { CobroSnapshot } from "../domain/charge";

export function aMovimientoCajaDto(snapshot: CobroSnapshot): MovimientoCajaDto {
  return {
    ...snapshot,
    saldoPendiente: Math.max(0, snapshot.valor - snapshot.valorPagado),
  };
}

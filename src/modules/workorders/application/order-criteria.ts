import type { Actor } from "@/shared/application/actor";
import { rangoDiaBogota } from "@/shared/domain/bogota-date";
import { ForbiddenError } from "@/shared/domain/errors";
import type { FiltrosOrdenes } from "../contracts";
import type { CriteriosOrdenes } from "../domain/work-order-read-repository";

/** Traduce los filtros a criterios de búsqueda; un técnico solo alcanza sus propias órdenes. */
export function construirCriterios(
  filtros: FiltrosOrdenes,
  actor: Actor,
  ahora: Date,
): CriteriosOrdenes {
  if (actor.rol !== "ADMIN" && actor.rol !== "ASESOR" && actor.rol !== "TECNICO") {
    throw new ForbiddenError("No tienes permisos para consultar órdenes");
  }

  const criterios: CriteriosOrdenes = { rangos: [] };
  const texto = filtros.q?.trim();

  if (actor.rol === "TECNICO") criterios.visiblePara = actor.id;
  if (texto) criterios.texto = texto;
  if (filtros.estado && filtros.estado !== "TODOS") criterios.estado = filtros.estado;
  if (filtros.tecnicoId) {
    criterios.tecnicoId = filtros.tecnicoId === "SIN_ASIGNAR" ? null : filtros.tecnicoId;
  }
  if (filtros.solicitadasPorCliente) criterios.solicitadasPorCliente = true;
  if (filtros.soloHoy) criterios.rangos = [rangoDiaBogota(ahora)];

  return criterios;
}

import type { Actor } from "@/shared/application/actor";
import type { Clock } from "@/shared/application/clock";
import { sumarDias } from "@/shared/domain/bogota-date";
import { ValidationError } from "@/shared/domain/errors";
import {
  DIAS_MAXIMOS_CALENDARIO,
  type FiltrosOrdenes,
  type OrdenesCalendarioResponse,
} from "../contracts";
import type { OrdenLecturaRepository, RangoFechas } from "../domain/work-order-read-repository";
import { proyectarOrden } from "./hydrate-order";
import { construirCriterios } from "./order-criteria";

function validarRango(desde: Date | undefined, hasta: Date | undefined): RangoFechas {
  if (!desde || !hasta) {
    throw new ValidationError("Indica la fecha inicial y la fecha final del calendario");
  }
  if (desde.getTime() >= hasta.getTime()) {
    throw new ValidationError("La fecha inicial debe ser anterior a la fecha final");
  }
  if (hasta.getTime() > sumarDias(desde, DIAS_MAXIMOS_CALENDARIO).getTime()) {
    throw new ValidationError(`El calendario admite máximo ${DIAS_MAXIMOS_CALENDARIO} días`);
  }
  return { desde, hasta };
}

/** Lista las órdenes programadas en `[desde, hasta)` y cuenta las que aún no tienen fecha. */
export class ListarOrdenesCalendario {
  constructor(
    private readonly lectura: OrdenLecturaRepository,
    private readonly clock: Clock,
  ) {}

  async ejecutar(
    { desde, hasta, ...filtros }: FiltrosOrdenes & { desde?: Date; hasta?: Date },
    actor: Actor,
  ): Promise<OrdenesCalendarioResponse> {
    const criterios = construirCriterios(filtros, actor, this.clock.ahora());
    const rango = validarRango(desde, hasta);

    const [ordenes, sinProgramar] = await Promise.all([
      this.lectura.listarCompleto({ ...criterios, rangos: [...(criterios.rangos ?? []), rango] }),
      this.lectura.contar({ ...criterios, rangos: [], sinProgramar: true }),
    ]);

    return { items: ordenes.map(proyectarOrden), total: ordenes.length, sinProgramar };
  }
}

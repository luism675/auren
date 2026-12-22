import type { Actor } from "@/shared/application/actor";
import { aRango, type Paginacion } from "@/shared/application/pagination";
import { ForbiddenError } from "@/shared/domain/errors";
import { METODOS_PAGO, type CajaListResponse, type FiltrosCaja } from "../contracts";
import type { CajaQuery } from "../domain/cashflow-query";
import { aMovimientoCajaDto } from "./charge-mapper";

/** Lista una página de movimientos de caja con el resumen global. */
export class ListarMovimientosCaja {
  constructor(private readonly caja: CajaQuery) {}

  async ejecutar(
    { q, estadoCaja, metodo }: FiltrosCaja,
    { pagina, porPagina }: Paginacion,
    actor: Actor,
  ): Promise<CajaListResponse> {
    if (actor.rol !== "ADMIN" && actor.rol !== "ASESOR") {
      throw new ForbiddenError("No tienes permisos para consultar contabilidad");
    }

    const [{ items, total }, resumen] = await Promise.all([
      this.caja.buscarPagina(
        {
          texto: q?.trim() || undefined,
          estadoCaja: estadoCaja === "TODOS" ? undefined : estadoCaja,
          metodo: metodo === "TODOS" ? undefined : metodo,
        },
        aRango({ pagina, porPagina }),
      ),
      this.caja.obtenerResumen(),
    ]);

    return {
      items: items.map((cobro) => aMovimientoCajaDto(cobro.toDto())),
      total,
      pagina,
      porPagina,
      resumen: {
        ...resumen,
        totalProyectado: resumen.enCaja + resumen.porCobrar + resumen.soloCotizado,
        porMetodo: METODOS_PAGO.map(
          (clave) =>
            resumen.porMetodo.find((m) => m.metodo === clave) ?? {
              metodo: clave,
              total: 0,
              cantidad: 0,
            },
        ),
      },
    };
  }
}

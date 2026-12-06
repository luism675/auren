import type { Actor } from "@/shared/application/actor";
import { ForbiddenError } from "@/shared/domain/errors";
import {
  METODOS_PAGO,
  type CajaListResponse,
  type EstadoCaja,
  type FiltrosCaja,
  type MovimientoCajaDto,
} from "../contracts";
import type { CobroRepository } from "../domain/charge-repository";
import { aMovimientoCajaDto } from "./charge-mapper";

const PRIORIDAD_ESTADO: Record<EstadoCaja, number> = {
  PENDIENTE: 0,
  PARCIAL: 1,
  PAGADO: 2,
  COTIZADO: 3,
};

export class ListarMovimientosCaja {
  constructor(private readonly repo: CobroRepository) {}

  async ejecutar(filtros: FiltrosCaja, actor: Actor): Promise<CajaListResponse> {
    if (actor.rol !== "ADMIN" && actor.rol !== "ASESOR") {
      throw new ForbiddenError("No tienes permisos para consultar contabilidad");
    }

    const todos: MovimientoCajaDto[] = (await this.repo.listarTodos()).map((c) =>
      aMovimientoCajaDto(c.toDto()),
    );

    const pagados = todos.filter((m) => m.estadoCaja === "PAGADO");
    const parciales = todos.filter((m) => m.estadoCaja === "PARCIAL");
    const pendientes = todos.filter((m) => m.estadoCaja === "PENDIENTE");
    const cotizados = todos.filter((m) => m.estadoCaja === "COTIZADO");

    const cobrados = [...pagados, ...parciales];
    const enCaja = cobrados.reduce((acc, m) => acc + m.valorPagado, 0);
    const porCobrar = [...pendientes, ...parciales].reduce(
      (acc, m) => acc + m.saldoPendiente,
      0,
    );
    const soloCotizado = cotizados.reduce((acc, m) => acc + m.valor, 0);

    const resumen = {
      enCaja,
      enCajaCount: pagados.length,
      parciales: parciales.length,
      porCobrar,
      porCobrarCount: pendientes.length,
      soloCotizado,
      soloCotizadoCount: cotizados.length,
      totalProyectado: enCaja + porCobrar + soloCotizado,
      porMetodo: METODOS_PAGO.map((metodo) => {
        let total = 0;
        let cantidad = 0;
        for (const m of cobrados) {
          if (m.abonos.length > 0) {
            const abonosDelMetodo = m.abonos.filter((a) => a.metodo === metodo);
            const sumaAbonos = m.abonos.reduce((acc, a) => acc + a.monto, 0);
            const diferencia = Math.max(0, m.valorPagado - sumaAbonos);
            const metodoRemanente = m.metodo ?? "OTRO";
            const aporteDiferencia =
              diferencia > 0 && metodoRemanente === metodo ? diferencia : 0;

            if (abonosDelMetodo.length > 0 || aporteDiferencia > 0) {
              total += abonosDelMetodo.reduce((acc, a) => acc + a.monto, 0) + aporteDiferencia;
              cantidad += 1;
            }
          } else if (m.metodo === metodo || (m.metodo === null && m.valorPagado > 0 && metodo === "OTRO")) {
            total += m.valorPagado;
            cantidad += 1;
          }
        }
        return { metodo, total, cantidad };
      }),
    };

    const q = filtros.q?.trim().toLowerCase() ?? "";

    const filtrados = todos
      .filter((m) => {
        if (
          filtros.estadoCaja &&
          filtros.estadoCaja !== "TODOS" &&
          m.estadoCaja !== filtros.estadoCaja
        ) {
          return false;
        }
        if (
          filtros.metodo &&
          filtros.metodo !== "TODOS" &&
          m.metodo !== filtros.metodo &&
          !m.abonos.some((a) => a.metodo === filtros.metodo)
        ) {
          return false;
        }
        if (!q) return true;
        return (
          `#${m.ordenNumero}`.includes(q) ||
          String(m.ordenNumero).includes(q) ||
          m.clienteNombre.toLowerCase().includes(q) ||
          m.servicioNombre.toLowerCase().includes(q) ||
          (m.numeroFactura ?? "").toLowerCase().includes(q) ||
          (m.referencia ?? "").toLowerCase().includes(q) ||
          m.abonos.some((a) => (a.referencia ?? "").toLowerCase().includes(q))
        );
      })
      .sort((a, b) => {
        const diffEstado = PRIORIDAD_ESTADO[a.estadoCaja] - PRIORIDAD_ESTADO[b.estadoCaja];
        return diffEstado !== 0 ? diffEstado : b.ordenNumero - a.ordenNumero;
      });

    return {
      items: filtrados,
      total: filtrados.length,
      resumen,
    };
  }
}

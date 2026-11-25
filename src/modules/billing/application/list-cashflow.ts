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
        const delMetodo = cobrados.filter((m) => m.metodo === metodo);
        return {
          metodo,
          total: delMetodo.reduce((acc, m) => acc + m.valorPagado, 0),
          cantidad: delMetodo.length,
        };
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
        if (filtros.metodo && filtros.metodo !== "TODOS" && m.metodo !== filtros.metodo) {
          return false;
        }
        if (!q) return true;
        return (
          `#${m.ordenNumero}`.includes(q) ||
          String(m.ordenNumero).includes(q) ||
          m.clienteNombre.toLowerCase().includes(q) ||
          m.servicioNombre.toLowerCase().includes(q) ||
          (m.numeroFactura ?? "").toLowerCase().includes(q) ||
          (m.referencia ?? "").toLowerCase().includes(q)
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

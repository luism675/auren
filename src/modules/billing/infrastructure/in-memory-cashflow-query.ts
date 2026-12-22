import type { Cobro, EstadoCajaDominio, MetodoPagoDominio } from "../domain/charge";
import type {
  CajaQuery,
  FiltrosMovimientos,
  ResumenMovimientos,
  TotalesMovimientos,
} from "../domain/cashflow-query";
import type { CobroRepository } from "../domain/charge-repository";
import { normalizarBusqueda } from "@/shared/domain/search-text";

const PRIORIDAD: Record<EstadoCajaDominio, number> = {
  PENDIENTE: 0,
  PARCIAL: 1,
  PAGADO: 2,
  COTIZADO: 3,
};

const sumar = (valores: number[]) => valores.reduce((acc, v) => acc + v, 0);

/** Solo para tests. */
export class InMemoryCajaQuery implements CajaQuery {
  constructor(private readonly repo: Pick<CobroRepository, "listarTodos">) {}

  async buscarPagina(filtros: FiltrosMovimientos, { skip, take }: { skip: number; take: number }) {
    const texto = normalizarBusqueda(filtros.texto ?? "");
    const filtrados = (await this.repo.listarTodos())
      .filter((cobro) => {
        const m = cobro.toDto();
        const abonos = m.abonos ?? [];
        if (filtros.estadoCaja && m.estadoCaja !== filtros.estadoCaja) return false;
        if (
          filtros.metodo &&
          m.metodo !== filtros.metodo &&
          !abonos.some((a) => a.metodo === filtros.metodo)
        ) {
          return false;
        }
        return [
          `#${m.ordenNumero}`,
          m.clienteNombre,
          m.servicioNombre,
          m.numeroFactura,
          m.referencia,
          ...abonos.map((a) => a.referencia),
        ].some((campo) => normalizarBusqueda(campo ?? "").includes(texto));
      })
      .sort(
        (a, b) =>
          PRIORIDAD[a.estadoCaja] - PRIORIDAD[b.estadoCaja] ||
          b.toDto().ordenNumero - a.toDto().ordenNumero,
      );
    return { items: filtrados.slice(skip, skip + take), total: filtrados.length };
  }

  async obtenerResumen(): Promise<ResumenMovimientos> {
    const todos = await this.repo.listarTodos();
    const con = (...estados: EstadoCajaDominio[]) =>
      todos.filter((c) => estados.includes(c.estadoCaja));
    const cobrados = con("PAGADO", "PARCIAL");

    return {
      enCaja: sumar(cobrados.map((c) => c.valorPagado)),
      enCajaCount: con("PAGADO").length,
      parciales: con("PARCIAL").length,
      porCobrar: sumar(con("PENDIENTE", "PARCIAL").map((c) => c.saldoPendiente)),
      porCobrarCount: con("PENDIENTE").length,
      soloCotizado: sumar(con("COTIZADO").map((c) => c.valor)),
      soloCotizadoCount: con("COTIZADO").length,
      porMetodo: this.repartir(cobrados),
    };
  }

  async obtenerTotales({ desde, hasta }: { desde: Date; hasta: Date }): Promise<TotalesMovimientos> {
    const todos = await this.repo.listarTodos();
    const enRango = todos.filter((c) => {
      const { pagadoEn } = c.toDto();
      return pagadoEn !== null && new Date(pagadoEn) >= desde && new Date(pagadoEn) < hasta;
    });
    const deudores = todos.filter((c) => c.estadoCaja === "PENDIENTE" || c.estadoCaja === "PARCIAL");
    return {
      cobrado: sumar(todos.map((c) => c.valorPagado)),
      cobradoEnRango: sumar(enRango.map((c) => c.valorPagado)),
      porCobrar: sumar(deudores.map((c) => c.saldoPendiente)),
      porCobrarCantidad: deudores.length,
    };
  }

  private repartir(cobrados: Cobro[]): ResumenMovimientos["porMetodo"] {
    const reparto = new Map<MetodoPagoDominio, { total: number; cantidad: number }>();
    for (const cobro of cobrados) {
      const { abonos = [], metodo, valorPagado } = cobro.toDto();
      const aportes = new Map<MetodoPagoDominio, number>();
      const aportar = (clave: MetodoPagoDominio, monto: number) =>
        aportes.set(clave, (aportes.get(clave) ?? 0) + monto);

      for (const abono of abonos) aportar(abono.metodo, abono.monto);
      const remanente = valorPagado - sumar(abonos.map((a) => a.monto));
      if (remanente > 0 || (abonos.length === 0 && metodo)) aportar(metodo ?? "OTRO", remanente);

      for (const [clave, monto] of aportes) {
        const previo = reparto.get(clave) ?? { total: 0, cantidad: 0 };
        reparto.set(clave, { total: previo.total + monto, cantidad: previo.cantidad + 1 });
      }
    }
    return [...reparto].map(([metodo, datos]) => ({ metodo, ...datos }));
  }
}

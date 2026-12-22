import type { Cobro, EstadoCajaDominio, MetodoPagoDominio } from "./charge";

/** Filtros de la caja; un campo ausente no restringe. */
export interface FiltrosMovimientos {
  texto?: string;
  estadoCaja?: EstadoCajaDominio;
  metodo?: MetodoPagoDominio;
}

/** Totales globales de la caja, sin filtros aplicados. */
export interface ResumenMovimientos {
  enCaja: number;
  enCajaCount: number;
  parciales: number;
  porCobrar: number;
  porCobrarCount: number;
  soloCotizado: number;
  soloCotizadoCount: number;
  /** Un método ausente equivale a cero. */
  porMetodo: Array<{ metodo: MetodoPagoDominio; total: number; cantidad: number }>;
}

export interface TotalesMovimientos {
  cobrado: number;
  cobradoEnRango: number;
  porCobrar: number;
  porCobrarCantidad: number;
}

/** Puerto de lectura de la caja: páginas y agregados, sin cargar todos los movimientos. */
export interface CajaQuery {
  /** Ordena por prioridad de estado y número de orden descendente; `total` cuenta lo filtrado. */
  buscarPagina(
    filtros: FiltrosMovimientos,
    rango: { skip: number; take: number },
  ): Promise<{ items: Cobro[]; total: number }>;
  obtenerResumen(): Promise<ResumenMovimientos>;
  /** `desde` incluido, `hasta` excluido. */
  obtenerTotales(rango: { desde: Date; hasta: Date }): Promise<TotalesMovimientos>;
}

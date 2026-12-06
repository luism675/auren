import type {
  CajaResumenDto,
  MetodoPago,
  MovimientoCajaDto,
} from "../../contracts";
import type { FiltroEstadoCaja } from "../lib/formato-contabilidad";

export const CAJA_POR_PAGINA = 25;

export type ModoSheetCaja = "view" | "pay";
export type OrigenSheetCaja = "detail" | "pay";

interface ContabilidadState {
  busqueda: string;
  estadoCaja: FiltroEstadoCaja;
  metodo: MetodoPago | "TODOS";
  paginaActual: number;
  hayFiltros: boolean;
  resumen: CajaResumenDto | undefined;
  itemsTotal: number;
  itemsPagina: MovimientoCajaDto[];
  selectedMovimiento: MovimientoCajaDto | null;
  sheetMode: ModoSheetCaja;
  sheetOrigin: OrigenSheetCaja;
  isLoading: boolean;
  isPlaceholderData: boolean;
  isError: boolean;
  errorMensaje: string;
}

interface ContabilidadActions {
  setBusqueda: (next: string) => void;
  limpiarBusqueda: () => void;
  setEstadoCaja: (next: FiltroEstadoCaja) => void;
  setMetodo: (next: MetodoPago | "TODOS") => void;
  setPagina: (next: number) => void;
  limpiarFiltros: () => void;
  abrirDetalle: (movimientoId: string) => void;
  abrirPagoDirecto: (movimientoId: string) => void;
  pasarAPagoDesdeDetalle: () => void;
  cancelarPago: () => void;
  cerrarSheet: () => void;
  reintentar: () => void;
}

interface ContabilidadMeta {
  porPagina: number;
  searchInputId: string;
  metodoSelectId: string;
}

export interface ContabilidadContextValue {
  state: ContabilidadState;
  actions: ContabilidadActions;
  meta: ContabilidadMeta;
}

export function paginarMovimientosCaja(
  items: ReadonlyArray<MovimientoCajaDto>,
  pagina: number,
): {
  paginaActual: number;
  itemsPagina: MovimientoCajaDto[];
} {
  const totalPaginas = Math.max(1, Math.ceil(items.length / CAJA_POR_PAGINA));
  const paginaActual = Math.min(Math.max(1, pagina), totalPaginas);
  const inicio = (paginaActual - 1) * CAJA_POR_PAGINA;
  return {
    paginaActual,
    itemsPagina: items.slice(inicio, inicio + CAJA_POR_PAGINA),
  };
}

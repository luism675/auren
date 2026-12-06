import type {
  ClientePorVencerDto,
  ReferidoDto,
  RetencionResumenDto,
  ValoracionDto,
} from "../../contracts";
import type {
  FiltroEstadoReferido,
  FiltroValoracion,
  TabRetencion,
  VentanaPorVencer,
} from "../lib/formato-retencion";

export const RETENCION_POR_PAGINA = 25;

export interface RetencionState {
  tab: TabRetencion;
  busqueda: string;
  ventana: VentanaPorVencer;
  filtroValoracion: FiltroValoracion;
  estadoReferido: FiltroEstadoReferido;
  paginaActual: number;
  hayFiltros: boolean;
  resumen: RetencionResumenDto | undefined;
  porVencerTotal: number;
  porVencerPagina: ClientePorVencerDto[];
  valoracionesTotal: number;
  valoracionesPagina: ValoracionDto[];
  referidosTotal: number;
  referidosPagina: ReferidoDto[];
  selectedPorVencer: ClientePorVencerDto | null;
  selectedValoracion: ValoracionDto | null;
  selectedReferido: ReferidoDto | null;
  atendiendoId: string | null;
  isLoadingResumen: boolean;
  isLoadingTabla: boolean;
  isPlaceholderData: boolean;
  isError: boolean;
  errorMensaje: string;
}

export interface RetencionActions {
  setTab: (next: TabRetencion) => void;
  setBusqueda: (next: string) => void;
  limpiarBusqueda: () => void;
  setVentana: (next: VentanaPorVencer) => void;
  setFiltroValoracion: (next: FiltroValoracion) => void;
  setEstadoReferido: (next: FiltroEstadoReferido) => void;
  setPagina: (next: number) => void;
  limpiarFiltros: () => void;
  abrirPorVencer: (id: string) => void;
  cerrarPorVencer: () => void;
  abrirValoracion: (id: string) => void;
  cerrarValoracion: () => void;
  abrirReferido: (id: string) => void;
  cerrarReferido: () => void;
  atenderValoracion: (valoracion: ValoracionDto) => Promise<void>;
  reintentar: () => void;
}

export interface RetencionMeta {
  porPagina: number;
  searchInputId: string;
}

export interface RetencionContextValue {
  state: RetencionState;
  actions: RetencionActions;
  meta: RetencionMeta;
}

export function paginarListaRetencion<T>(items: ReadonlyArray<T>, pagina: number): {
  paginaActual: number;
  itemsPagina: T[];
} {
  const totalPaginas = Math.max(1, Math.ceil(items.length / RETENCION_POR_PAGINA));
  const paginaActual = Math.min(Math.max(1, pagina), totalPaginas);
  const inicio = (paginaActual - 1) * RETENCION_POR_PAGINA;
  return {
    paginaActual,
    itemsPagina: items.slice(inicio, inicio + RETENCION_POR_PAGINA),
  };
}

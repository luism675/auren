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

export interface RetencionState {
  tab: TabRetencion;
  busqueda: string;
  ventana: VentanaPorVencer;
  filtroValoracion: FiltroValoracion;
  estadoReferido: FiltroEstadoReferido;
  pagina: number;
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
  isErrorResumen: boolean;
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
  abrirPorVencer: (item: ClientePorVencerDto) => void;
  cerrarPorVencer: () => void;
  abrirValoracion: (valoracion: ValoracionDto) => void;
  cerrarValoracion: () => void;
  abrirReferido: (referido: ReferidoDto) => void;
  cerrarReferido: () => void;
  atenderValoracion: (valoracion: ValoracionDto) => Promise<void>;
  reintentar: () => void;
  reintentarResumen: () => void;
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

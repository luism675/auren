import type { ServicioDto } from "../../contracts";
import type { FiltroEstadoServicio } from "../lib/formato-servicios";

export const SERVICIOS_POR_PAGINA = 25;

export type ModoSheetServicio = "view" | "edit";

interface CatalogoState {
  busqueda: string;
  estado: FiltroEstadoServicio;
  paginaActual: number;
  hayFiltros: boolean;
  serviciosResumen: ServicioDto[];
  itemsFiltrados: ServicioDto[];
  itemsPagina: ServicioDto[];
  selectedServicio: ServicioDto | null;
  sheetMode: ModoSheetServicio;
  crearAbierto: boolean;
  servicioEstado: ServicioDto | null;
  isLoadingResumen: boolean;
  isErrorResumen: boolean;
  isLoadingLista: boolean;
  isPlaceholderData: boolean;
  isErrorLista: boolean;
  errorMessage: string;
}

interface CatalogoActions {
  setBusqueda: (next: string) => void;
  limpiarBusqueda: () => void;
  setEstado: (next: FiltroEstadoServicio) => void;
  setPagina: (next: number) => void;
  limpiarFiltros: () => void;
  abrirDetalle: (servicioId: string) => void;
  cambiarModoSheet: (mode: ModoSheetServicio) => void;
  cerrarSheet: () => void;
  abrirCrear: () => void;
  cerrarCrear: () => void;
  solicitarCambioEstado: (servicio: ServicioDto) => void;
  cerrarCambioEstado: () => void;
  reintentar: () => void;
}

interface CatalogoMeta {
  porPagina: number;
  searchInputId: string;
  hayOverlaySuperior: boolean;
}

export interface CatalogoContextValue {
  state: CatalogoState;
  actions: CatalogoActions;
  meta: CatalogoMeta;
}

export function paginarServicios(
  items: ReadonlyArray<ServicioDto>,
  pagina: number,
): {
  paginaActual: number;
  itemsPagina: ServicioDto[];
} {
  const totalPaginas = Math.max(1, Math.ceil(items.length / SERVICIOS_POR_PAGINA));
  const paginaActual = Math.min(Math.max(1, pagina), totalPaginas);
  const inicio = (paginaActual - 1) * SERVICIOS_POR_PAGINA;
  return {
    paginaActual,
    itemsPagina: items.slice(inicio, inicio + SERVICIOS_POR_PAGINA),
  };
}

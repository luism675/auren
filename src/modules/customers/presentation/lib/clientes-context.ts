import { createContext } from "react";
import type {
  ClienteResumenDto,
  ClientesListResponse,
} from "../../contracts";
import type { FiltroUbicacionValor } from "../components/lista-ubicaciones-filtro";
import type { FiltroTipoCliente } from "./formato-clientes";

export const CLIENTES_POR_PAGINA = 25;

export type ModoSheetCliente = "view" | "edit";

export interface ClientesState {
  busqueda: string;
  busquedaDebounced: string;
  tipo: FiltroTipoCliente;
  ubicacion: FiltroUbicacionValor;
  soloConsentimiento: boolean;
  hayFiltrosActivos: boolean;
  pagina: number;
  totalPaginas: number;
  clientes: ClienteResumenDto[];
  clientesPaginados: ClienteResumenDto[];
  totalFiltrados: number;
  resumen: ClientesListResponse["resumen"] | undefined;
  ubicaciones: ClientesListResponse["ubicaciones"];
  isLoading: boolean;
  isFetching: boolean;
  isError: boolean;
  error: unknown;
  clienteSeleccionado: ClienteResumenDto | null;
  cargandoDetalle: boolean;
  modoSheet: ModoSheetCliente;
  archivarAbierto: boolean;
}

export interface ClientesActions {
  setBusqueda: (valor: string) => void;
  setTipo: (valor: FiltroTipoCliente) => void;
  setUbicacion: (valor: FiltroUbicacionValor) => void;
  toggleSoloConsentimiento: () => void;
  limpiarFiltros: () => void;
  setPagina: (pagina: number) => void;
  recargar: () => void;
  abrirDetalle: (cliente: ClienteResumenDto) => void;
  cerrarDetalle: () => void;
  setModoSheet: (modo: ModoSheetCliente) => void;
  abrirArchivar: () => void;
  cerrarArchivar: () => void;
}

export interface ClientesMeta {
  hayOverlaySuperior: boolean;
}

export interface ClientesContextValue {
  state: ClientesState;
  actions: ClientesActions;
  meta: ClientesMeta;
}

export const ClientesContext = createContext<ClientesContextValue | null>(null);

export function paginarClientes(
  clientes: ClienteResumenDto[],
  pagina: number,
  porPagina = CLIENTES_POR_PAGINA
): {
  totalPaginas: number;
  paginaSegura: number;
  items: ClienteResumenDto[];
} {
  const totalPaginas = Math.max(1, Math.ceil(clientes.length / porPagina));
  const paginaSegura = Math.min(Math.max(1, pagina), totalPaginas);
  const inicio = (paginaSegura - 1) * porPagina;
  return {
    totalPaginas,
    paginaSegura,
    items: clientes.slice(inicio, inicio + porPagina),
  };
}

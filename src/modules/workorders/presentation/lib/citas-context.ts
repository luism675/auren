import { createContext } from "react";
import {
  ESTADOS_ORDEN,
  type EstadoOrden,
  type OrdenListaDto,
  type OrdenesListResponse,
} from "../../contracts";

export const ESTADO_LABEL: Record<EstadoOrden, string> = {
  POR_CONFIRMAR: "Por confirmar",
  CONFIRMADA: "Confirmada",
  EN_EJECUCION: "En ejecución",
  COMPLETADA: "Completada",
  REPROGRAMADA: "Reprogramada",
  CANCELADA: "Cancelada",
};

export const FILTROS_ESTADO: ReadonlyArray<{
  value: EstadoOrden | "TODOS";
  label: string;
}> = [
  { value: "TODOS", label: "Todos" },
  ...ESTADOS_ORDEN.map((estado) => ({
    value: estado,
    label: ESTADO_LABEL[estado],
  })),
];

export interface TecnicoActivoOpcion {
  id: string;
  nombre: string;
  apellido: string;
}

export interface CitasContextValue {
  state: {
    busqueda: string;
    estado: EstadoOrden | "TODOS";
    tecnicoId: string;
    soloHoy: boolean;
    solicitadasPorCliente: boolean;
    hayFiltros: boolean;
    items: OrdenListaDto[];
    total: number;
    pagina: number;
    porPagina: number;
    resumen: OrdenesListResponse["resumen"] | null;
    tecnicos: TecnicoActivoOpcion[];
    citaSeleccionada: OrdenListaDto | null;
    isLoading: boolean;
    isFetching: boolean;
    isError: boolean;
    errorMensaje: string;
  };
  actions: {
    setBusqueda: (valor: string) => void;
    setEstado: (valor: EstadoOrden | "TODOS") => void;
    setTecnicoId: (valor: string) => void;
    toggleSoloHoy: () => void;
    toggleSolicitadasPorCliente: () => void;
    limpiarFiltros: () => void;
    setPagina: (pagina: number) => void;
    abrirDetalle: (orden: OrdenListaDto) => void;
    cerrarDetalle: () => void;
    reintentar: () => void;
  };
}

export const CitasContext = createContext<CitasContextValue | null>(null);

"use client";

import {
  createContext,
  use,
  useEffect,
  useId,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import type { FiltrosUsuarios, Rol, UsuarioDto } from "../../contracts";
import { useUsuarios } from "../hooks/use-usuarios";
import { ApiError } from "@/shared/presentation/api-client";

export type FiltroRolEmpleado = Rol | "TODOS";
export type FiltroEstadoEmpleado = "TODOS" | "ACTIVOS" | "INACTIVOS";
export type ModoSheetEmpleado = "view" | "edit";

const POR_PAGINA = 25;

interface EmpleadosState {
  busqueda: string;
  rol: FiltroRolEmpleado;
  estado: FiltroEstadoEmpleado;
  paginaActual: number;
  totalPaginas: number;
  hayFiltros: boolean;
  usuariosResumen: UsuarioDto[];
  itemsFiltrados: UsuarioDto[];
  itemsPagina: UsuarioDto[];
  selectedUsuario: UsuarioDto | null;
  sheetMode: ModoSheetEmpleado;
  crearAbierto: boolean;
  empleadoEstado: UsuarioDto | null;
  empleadoEliminar: UsuarioDto | null;
  isLoadingResumen: boolean;
  isErrorResumen: boolean;
  isLoadingLista: boolean;
  isPlaceholderData: boolean;
  isErrorLista: boolean;
  errorMessage: string;
}

interface EmpleadosActions {
  setBusqueda: (next: string) => void;
  limpiarBusqueda: () => void;
  setRol: (next: FiltroRolEmpleado) => void;
  setEstado: (next: FiltroEstadoEmpleado) => void;
  setPagina: (next: number) => void;
  limpiarFiltros: () => void;
  abrirDetalle: (usuarioId: string) => void;
  abrirEdicion: (usuarioId: string) => void;
  cambiarModoSheet: (mode: ModoSheetEmpleado) => void;
  cerrarSheet: () => void;
  abrirCrear: () => void;
  cerrarCrear: () => void;
  solicitarCambioEstado: (usuario: UsuarioDto) => void;
  cerrarCambioEstado: () => void;
  solicitarEliminar: (usuario: UsuarioDto) => void;
  cerrarEliminar: () => void;
  reintentar: () => void;
}

interface EmpleadosMeta {
  porPagina: number;
  searchInputId: string;
  rolSelectId: string;
  hayOverlaySuperior: boolean;
}

interface EmpleadosContextValue {
  state: EmpleadosState;
  actions: EmpleadosActions;
  meta: EmpleadosMeta;
}

const EmpleadosContext = createContext<EmpleadosContextValue | null>(null);

export function useEmpleados(): EmpleadosContextValue {
  const ctx = use(EmpleadosContext);
  if (!ctx) {
    throw new Error("useEmpleados debe usarse dentro de EmpleadosProvider");
  }
  return ctx;
}

export function EmpleadosProvider({ children }: { children: ReactNode }) {
  const searchInputId = useId();
  const rolSelectId = useId();

  const [busqueda, setBusquedaState] = useState("");
  const [busquedaDebounced, setBusquedaDebounced] = useState("");
  const [rol, setRolState] = useState<FiltroRolEmpleado>("TODOS");
  const [estado, setEstadoState] = useState<FiltroEstadoEmpleado>("TODOS");
  const [pagina, setPagina] = useState(1);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [sheetMode, setSheetMode] = useState<ModoSheetEmpleado>("view");
  const [crearAbierto, setCrearAbierto] = useState(false);
  const [empleadoEstado, setEmpleadoEstado] = useState<UsuarioDto | null>(null);
  const [empleadoEliminar, setEmpleadoEliminar] = useState<UsuarioDto | null>(null);

  useEffect(() => {
    const timer = setTimeout(() => setBusquedaDebounced(busqueda), 200);
    return () => clearTimeout(timer);
  }, [busqueda]);

  const filtros = useMemo<FiltrosUsuarios>(() => {
    const q = busquedaDebounced.trim() || undefined;
    if (!q && rol === "TODOS" && estado === "TODOS") return {};
    return { q, rol, estado };
  }, [busquedaDebounced, rol, estado]);

  const resumenQuery = useUsuarios({});
  const listaQuery = useUsuarios(filtros);

  const usuariosResumen = useMemo(() => resumenQuery.data ?? [], [resumenQuery.data]);
  const itemsFiltrados = useMemo(() => listaQuery.data ?? [], [listaQuery.data]);
  const totalPaginas = Math.max(1, Math.ceil(itemsFiltrados.length / POR_PAGINA));
  const paginaActual = Math.min(Math.max(1, pagina), totalPaginas);

  const itemsPagina = useMemo(() => {
    const inicio = (paginaActual - 1) * POR_PAGINA;
    return itemsFiltrados.slice(inicio, inicio + POR_PAGINA);
  }, [itemsFiltrados, paginaActual]);

  const selectedUsuario = useMemo(() => {
    if (!selectedId) return null;
    return (
      itemsFiltrados.find((u) => u.id === selectedId) ??
      usuariosResumen.find((u) => u.id === selectedId) ??
      null
    );
  }, [itemsFiltrados, usuariosResumen, selectedId]);

  const hayFiltros = busqueda.trim().length > 0 || rol !== "TODOS" || estado !== "TODOS";
  const hayOverlaySuperior =
    crearAbierto || empleadoEstado !== null || empleadoEliminar !== null;

  const errorMessage =
    listaQuery.error instanceof ApiError
      ? listaQuery.error.message
      : "No pudimos cargar el equipo de trabajo. Revisa tu conexión e intenta de nuevo.";

  const value: EmpleadosContextValue = {
    state: {
      busqueda,
      rol,
      estado,
      paginaActual,
      totalPaginas,
      hayFiltros,
      usuariosResumen,
      itemsFiltrados,
      itemsPagina,
      selectedUsuario,
      sheetMode,
      crearAbierto,
      empleadoEstado,
      empleadoEliminar,
      isLoadingResumen: resumenQuery.isLoading,
      isErrorResumen: resumenQuery.isError,
      isLoadingLista: listaQuery.isLoading,
      isPlaceholderData: listaQuery.isPlaceholderData,
      isErrorLista: listaQuery.isError,
      errorMessage,
    },
    actions: {
      setBusqueda(next) {
        setBusquedaState(next);
        setPagina(1);
      },
      limpiarBusqueda() {
        setBusquedaState("");
        setBusquedaDebounced("");
        setPagina(1);
      },
      setRol(next) {
        setRolState(next);
        setPagina(1);
      },
      setEstado(next) {
        setEstadoState(next);
        setPagina(1);
      },
      setPagina(next) {
        setPagina(next);
      },
      limpiarFiltros() {
        setBusquedaState("");
        setBusquedaDebounced("");
        setRolState("TODOS");
        setEstadoState("TODOS");
        setPagina(1);
      },
      abrirDetalle(usuarioId) {
        setSelectedId(usuarioId);
        setSheetMode("view");
      },
      abrirEdicion(usuarioId) {
        setSelectedId(usuarioId);
        setSheetMode("edit");
      },
      cambiarModoSheet(mode) {
        setSheetMode(mode);
      },
      cerrarSheet() {
        setSelectedId(null);
        setSheetMode("view");
      },
      abrirCrear() {
        setCrearAbierto(true);
      },
      cerrarCrear() {
        setCrearAbierto(false);
      },
      solicitarCambioEstado(usuario) {
        setEmpleadoEstado(usuario);
      },
      cerrarCambioEstado() {
        setEmpleadoEstado(null);
      },
      solicitarEliminar(usuario) {
        setEmpleadoEliminar(usuario);
      },
      cerrarEliminar() {
        setEmpleadoEliminar(null);
      },
      reintentar() {
        void listaQuery.refetch();
        void resumenQuery.refetch();
      },
    },
    meta: {
      porPagina: POR_PAGINA,
      searchInputId,
      rolSelectId,
      hayOverlaySuperior,
    },
  };

  return <EmpleadosContext value={value}>{children}</EmpleadosContext>;
}

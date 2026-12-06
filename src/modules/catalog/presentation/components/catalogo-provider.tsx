"use client";

import { createContext, use, useEffect, useId, useMemo, useState, type ReactNode } from "react";
import type { FiltrosServicios, ServicioDto } from "../../contracts";
import { useServicios } from "../hooks/use-servicios";
import {
  paginarServicios,
  SERVICIOS_POR_PAGINA,
  type CatalogoContextValue,
  type ModoSheetServicio,
} from "../lib/catalogo-context";
import type { FiltroEstadoServicio } from "../lib/formato-servicios";
import { ApiError } from "@/shared/presentation/api-client";

const CatalogoContext = createContext<CatalogoContextValue | null>(null);

export function useCatalogo(): CatalogoContextValue {
  const ctx = use(CatalogoContext);
  if (!ctx) {
    throw new Error("useCatalogo debe usarse dentro de CatalogoProvider");
  }
  return ctx;
}

export function CatalogoProvider({ children }: { children: ReactNode }) {
  const searchInputId = useId();

  const [busqueda, setBusquedaState] = useState("");
  const [busquedaDebounced, setBusquedaDebounced] = useState("");
  const [estado, setEstadoState] = useState<FiltroEstadoServicio>("TODOS");
  const [pagina, setPagina] = useState(1);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [sheetMode, setSheetMode] = useState<ModoSheetServicio>("view");
  const [crearAbierto, setCrearAbierto] = useState(false);
  const [servicioEstado, setServicioEstado] = useState<ServicioDto | null>(null);

  useEffect(() => {
    const timer = setTimeout(() => setBusquedaDebounced(busqueda), 200);
    return () => clearTimeout(timer);
  }, [busqueda]);

  const filtros = useMemo<FiltrosServicios>(() => {
    const next: FiltrosServicios = {};
    if (busquedaDebounced.trim()) next.q = busquedaDebounced.trim();
    if (estado !== "TODOS") next.estado = estado;
    return next;
  }, [busquedaDebounced, estado]);

  const resumenQuery = useServicios({});
  const listaQuery = useServicios(filtros);

  const serviciosResumen = useMemo(() => resumenQuery.data ?? [], [resumenQuery.data]);
  const itemsFiltrados = useMemo(() => listaQuery.data ?? [], [listaQuery.data]);

  const { paginaActual, itemsPagina } = useMemo(
    () => paginarServicios(itemsFiltrados, pagina),
    [itemsFiltrados, pagina],
  );

  const selectedServicio = useMemo(() => {
    if (!selectedId) return null;
    return (
      itemsFiltrados.find((s) => s.id === selectedId) ??
      serviciosResumen.find((s) => s.id === selectedId) ??
      null
    );
  }, [itemsFiltrados, serviciosResumen, selectedId]);

  const hayFiltros = busqueda.trim().length > 0 || estado !== "TODOS";
  const hayOverlaySuperior = crearAbierto || servicioEstado !== null;

  const errorActual = listaQuery.error ?? resumenQuery.error;
  const errorMessage =
    errorActual instanceof ApiError
      ? errorActual.message
      : "No pudimos cargar el catálogo de servicios. Revisa tu conexión e intenta de nuevo.";

  const value: CatalogoContextValue = {
    state: {
      busqueda,
      estado,
      paginaActual,
      hayFiltros,
      serviciosResumen,
      itemsFiltrados,
      itemsPagina,
      selectedServicio,
      sheetMode,
      crearAbierto,
      servicioEstado,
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
        setEstadoState("TODOS");
        setPagina(1);
      },
      abrirDetalle(servicioId) {
        setSelectedId(servicioId);
        setSheetMode("view");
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
      solicitarCambioEstado(servicio) {
        setServicioEstado(servicio);
      },
      cerrarCambioEstado() {
        setServicioEstado(null);
      },
      reintentar() {
        void listaQuery.refetch();
        if (resumenQuery.isError) void resumenQuery.refetch();
      },
    },
    meta: {
      porPagina: SERVICIOS_POR_PAGINA,
      searchInputId,
      hayOverlaySuperior,
    },
  };

  return <CatalogoContext value={value}>{children}</CatalogoContext>;
}

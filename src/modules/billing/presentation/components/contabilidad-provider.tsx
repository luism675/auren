"use client";

import { createContext, use, useEffect, useId, useMemo, useState, type ReactNode } from "react";
import type { FiltrosCaja, MetodoPago } from "../../contracts";
import { useCobros } from "../hooks/use-cobros";
import {
  CAJA_POR_PAGINA,
  paginarMovimientosCaja,
  type ContabilidadContextValue,
  type ModoSheetCaja,
  type OrigenSheetCaja,
} from "../lib/contabilidad-context";
import type { FiltroEstadoCaja } from "../lib/formato-contabilidad";

const ContabilidadContext = createContext<ContabilidadContextValue | null>(null);

export function useContabilidad(): ContabilidadContextValue {
  const ctx = use(ContabilidadContext);
  if (!ctx) {
    throw new Error("useContabilidad debe usarse dentro de ContabilidadProvider");
  }
  return ctx;
}

export function ContabilidadProvider({ children }: { children: ReactNode }) {
  const searchInputId = useId();
  const metodoSelectId = useId();

  const [busqueda, setBusquedaState] = useState("");
  const [busquedaDebounced, setBusquedaDebounced] = useState("");
  const [estadoCaja, setEstadoCajaState] = useState<FiltroEstadoCaja>("TODOS");
  const [metodo, setMetodoState] = useState<MetodoPago | "TODOS">("TODOS");
  const [pagina, setPagina] = useState(1);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [sheetMode, setSheetMode] = useState<ModoSheetCaja>("view");
  const [sheetOrigin, setSheetOrigin] = useState<OrigenSheetCaja>("detail");

  useEffect(() => {
    const timer = setTimeout(() => setBusquedaDebounced(busqueda), 200);
    return () => clearTimeout(timer);
  }, [busqueda]);

  const filtros = useMemo<FiltrosCaja>(
    () => ({
      q: busquedaDebounced.trim() || undefined,
      estadoCaja,
      metodo,
    }),
    [busquedaDebounced, estadoCaja, metodo],
  );

  const { data, isLoading, isPlaceholderData, isError, error, refetch } = useCobros(filtros);

  const items = useMemo(() => data?.items ?? [], [data?.items]);
  const { paginaActual, itemsPagina } = useMemo(
    () => paginarMovimientosCaja(items, pagina),
    [items, pagina],
  );

  const selectedMovimiento = useMemo(
    () => (selectedId ? (items.find((item) => item.id === selectedId) ?? null) : null),
    [items, selectedId],
  );

  const hayFiltros = Boolean(
    busqueda.trim() || estadoCaja !== "TODOS" || metodo !== "TODOS",
  );

  const errorMensaje =
    error instanceof Error && error.message
      ? error.message
      : "No pudimos cargar los movimientos de caja. Revisa tu conexión e intenta de nuevo.";

  const value: ContabilidadContextValue = {
    state: {
      busqueda,
      estadoCaja,
      metodo,
      paginaActual,
      hayFiltros,
      resumen: data?.resumen,
      itemsTotal: items.length,
      itemsPagina,
      selectedMovimiento,
      sheetMode,
      sheetOrigin,
      isLoading,
      isPlaceholderData,
      isError,
      errorMensaje,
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
      setEstadoCaja(next) {
        setEstadoCajaState(next);
        setPagina(1);
      },
      setMetodo(next) {
        setMetodoState(next);
        setPagina(1);
      },
      setPagina(next) {
        setPagina(next);
      },
      limpiarFiltros() {
        setBusquedaState("");
        setBusquedaDebounced("");
        setEstadoCajaState("TODOS");
        setMetodoState("TODOS");
        setPagina(1);
      },
      abrirDetalle(movimientoId) {
        setSelectedId(movimientoId);
        setSheetMode("view");
        setSheetOrigin("detail");
      },
      abrirPagoDirecto(movimientoId) {
        setSelectedId(movimientoId);
        setSheetMode("pay");
        setSheetOrigin("pay");
      },
      pasarAPagoDesdeDetalle() {
        setSheetMode("pay");
      },
      cancelarPago() {
        if (sheetOrigin === "detail") {
          setSheetMode("view");
          return;
        }
        setSelectedId(null);
        setSheetMode("view");
      },
      cerrarSheet() {
        setSelectedId(null);
        setSheetMode("view");
      },
      reintentar() {
        void refetch();
      },
    },
    meta: {
      porPagina: CAJA_POR_PAGINA,
      searchInputId,
      metodoSelectId,
    },
  };

  return <ContabilidadContext value={value}>{children}</ContabilidadContext>;
}

"use client";

import { createContext, use, useEffect, useId, useMemo, useState, type ReactNode } from "react";
import { POR_PAGINA_DEFECTO } from "@/shared/application/pagination";
import type { FiltrosCaja, MetodoPago } from "../../contracts";
import { useCobro, useCobros } from "../hooks/use-cobros";
import type {
  ContabilidadContextValue,
  ModoSheetCaja,
  OrigenSheetCaja,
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
    const siguiente = busqueda.trim();
    if (siguiente === busquedaDebounced) return;
    const timer = setTimeout(() => {
      setBusquedaDebounced(siguiente);
      setPagina(1);
    }, 300);
    return () => clearTimeout(timer);
  }, [busqueda, busquedaDebounced]);

  const filtros = useMemo<FiltrosCaja>(
    () => ({
      q: busquedaDebounced || undefined,
      estadoCaja,
      metodo,
    }),
    [busquedaDebounced, estadoCaja, metodo],
  );

  const { data, isLoading, isPlaceholderData, isError, error, refetch } = useCobros(filtros, {
    pagina,
    porPagina: POR_PAGINA_DEFECTO,
  });

  // Si la página ya no existe (por ejemplo, tras registrar un pago), vuelve a la última válida.
  const ultimaPagina = Math.max(1, Math.ceil((data?.total ?? 0) / POR_PAGINA_DEFECTO));
  if (data && !isPlaceholderData && pagina > ultimaPagina) setPagina(ultimaPagina);

  const itemsPagina = data?.items ?? [];
  const enPagina = itemsPagina.find((item) => item.id === selectedId);
  const detalle = useCobro(selectedId, enPagina);
  const selectedMovimiento = selectedId ? (detalle.data ?? enPagina ?? null) : null;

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
      paginaActual: pagina,
      hayFiltros,
      resumen: data?.resumen,
      itemsTotal: data?.total ?? 0,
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
      porPagina: POR_PAGINA_DEFECTO,
      searchInputId,
      metodoSelectId,
    },
  };

  return <ContabilidadContext value={value}>{children}</ContabilidadContext>;
}

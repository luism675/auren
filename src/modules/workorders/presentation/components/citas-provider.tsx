"use client";

import type { ReactNode } from "react";
import { use, useCallback, useEffect, useMemo, useState } from "react";
import { usePathname, useSearchParams } from "next/navigation";
import { POR_PAGINA_DEFECTO, type Paginacion } from "@/shared/application/pagination";
import type {
  EstadoOrden,
  FiltrosOrdenes,
  OrdenListaDto,
} from "../../contracts";
import { useOrden, useOrdenes, useTecnicosActivos } from "../hooks/use-ordenes";
import {
  CitasContext,
  type CitasContextValue,
} from "../lib/citas-context";
import { ultimaPagina } from "../lib/ultima-pagina";

function sincronizarCitaEnUrl(
  pathname: string,
  searchParams: URLSearchParams,
  id: string | null,
) {
  const params = new URLSearchParams(searchParams.toString());
  if (id) {
    params.set("cita", id);
  } else {
    params.delete("cita");
  }
  const queryString = params.toString();
  const nextUrl = queryString ? `${pathname}?${queryString}` : pathname;
  window.history.replaceState(null, "", nextUrl);
}

export function CitasProvider({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const citaIdUrl = searchParams.get("cita");

  const [busqueda, setBusquedaState] = useState("");
  const [busquedaDebounced, setBusquedaDebounced] = useState("");
  const [estado, setEstadoState] = useState<EstadoOrden | "TODOS">("TODOS");
  const [tecnicoId, setTecnicoIdState] = useState("");
  const [soloHoy, setSoloHoy] = useState(false);
  const [solicitadasPorCliente, setSolicitadasPorCliente] = useState(false);
  const [pagina, setPagina] = useState(1);

  const [prevCitaIdUrl, setPrevCitaIdUrl] = useState<string | null>(citaIdUrl);
  const [citaIdLocal, setCitaIdLocal] = useState<string | null>(citaIdUrl);

  if (citaIdUrl !== prevCitaIdUrl) {
    setPrevCitaIdUrl(citaIdUrl);
    setCitaIdLocal(citaIdUrl);
  }

  useEffect(() => {
    const texto = busqueda.trim();
    if (texto === busquedaDebounced) return;
    const timer = window.setTimeout(() => {
      setBusquedaDebounced(texto);
      setPagina(1);
    }, 300);
    return () => window.clearTimeout(timer);
  }, [busqueda, busquedaDebounced]);

  const filtros = useMemo<FiltrosOrdenes & Paginacion>(
    () => ({
      q: busquedaDebounced || undefined,
      estado,
      tecnicoId: tecnicoId || undefined,
      soloHoy,
      solicitadasPorCliente,
      pagina,
      porPagina: POR_PAGINA_DEFECTO,
    }),
    [busquedaDebounced, estado, tecnicoId, soloHoy, solicitadasPorCliente, pagina],
  );

  const hayFiltros = Boolean(
    filtros.q ||
      (filtros.estado && filtros.estado !== "TODOS") ||
      filtros.tecnicoId ||
      filtros.soloHoy ||
      filtros.solicitadasPorCliente,
  );

  const { data, isLoading, isFetching, isPlaceholderData, isError, error, refetch } =
    useOrdenes(filtros);
  const { data: citaPorId } = useOrden(citaIdLocal);
  const { data: tecnicos = [] } = useTecnicosActivos();

  // Si la lista se acortó y la página ya no existe, vuelve a la última con datos.
  const paginaFinal = data ? ultimaPagina(data.total, data.porPagina) : pagina;
  if (!isPlaceholderData && pagina > paginaFinal) setPagina(paginaFinal);

  const items = useMemo(() => data?.items ?? [], [data?.items]);

  // El detalle se pide por id; la fila cargada solo adelanta la apertura.
  const citaSeleccionada = useMemo(
    () => citaPorId ?? items.find((item) => item.id === citaIdLocal) ?? null,
    [citaPorId, items, citaIdLocal],
  );

  const setBusqueda = useCallback((valor: string) => {
    setBusquedaState(valor);
    if (!valor.trim()) {
      setBusquedaDebounced("");
      setPagina(1);
    }
  }, []);

  const setEstado = useCallback((valor: EstadoOrden | "TODOS") => {
    setEstadoState(valor);
    setPagina(1);
  }, []);

  const setTecnicoId = useCallback((valor: string) => {
    setTecnicoIdState(valor);
    setPagina(1);
  }, []);

  const toggleSoloHoy = useCallback(() => {
    setSoloHoy((prev) => !prev);
    setPagina(1);
  }, []);

  // Al activarlo muestra las que esperan respuesta; el estado se puede cambiar después.
  const toggleSolicitadasPorCliente = useCallback(() => {
    setSolicitadasPorCliente(!solicitadasPorCliente);
    setEstadoState(solicitadasPorCliente ? "TODOS" : "POR_CONFIRMAR");
    setPagina(1);
  }, [solicitadasPorCliente]);

  const limpiarFiltros = useCallback(() => {
    setBusquedaState("");
    setBusquedaDebounced("");
    setEstadoState("TODOS");
    setTecnicoIdState("");
    setSoloHoy(false);
    setSolicitadasPorCliente(false);
    setPagina(1);
  }, []);

  const abrirDetalle = useCallback(
    (orden: OrdenListaDto) => {
      setCitaIdLocal(orden.id);
      sincronizarCitaEnUrl(pathname, searchParams, orden.id);
    },
    [pathname, searchParams],
  );

  const cerrarDetalle = useCallback(() => {
    setCitaIdLocal(null);
    sincronizarCitaEnUrl(pathname, searchParams, null);
  }, [pathname, searchParams]);

  const reintentar = useCallback(() => {
    void refetch();
  }, [refetch]);

  const errorMensaje =
    error instanceof Error && error.message
      ? error.message
      : "Revisa tu conexión e intenta de nuevo.";

  const value = useMemo<CitasContextValue>(
    () => ({
      state: {
        busqueda,
        estado,
        tecnicoId,
        soloHoy,
        solicitadasPorCliente,
        hayFiltros,
        items,
        total: data?.total ?? 0,
        pagina,
        porPagina: POR_PAGINA_DEFECTO,
        resumen: data?.resumen ?? null,
        tecnicos,
        citaSeleccionada,
        isLoading,
        isFetching,
        isError,
        errorMensaje,
      },
      actions: {
        setBusqueda,
        setEstado,
        setTecnicoId,
        toggleSoloHoy,
        toggleSolicitadasPorCliente,
        limpiarFiltros,
        setPagina,
        abrirDetalle,
        cerrarDetalle,
        reintentar,
      },
    }),
    [
      busqueda,
      estado,
      tecnicoId,
      soloHoy,
      solicitadasPorCliente,
      hayFiltros,
      items,
      data?.total,
      pagina,
      data?.resumen,
      tecnicos,
      citaSeleccionada,
      isLoading,
      isFetching,
      isError,
      errorMensaje,
      setBusqueda,
      setEstado,
      setTecnicoId,
      toggleSoloHoy,
      toggleSolicitadasPorCliente,
      limpiarFiltros,
      abrirDetalle,
      cerrarDetalle,
      reintentar,
    ],
  );

  return <CitasContext value={value}>{children}</CitasContext>;
}

export function useCitas(): CitasContextValue {
  const ctx = use(CitasContext);
  if (!ctx) {
    throw new Error("useCitas debe usarse dentro de CitasProvider");
  }
  return ctx;
}

"use client";

import type { ReactNode } from "react";
import { use, useCallback, useEffect, useMemo, useState } from "react";
import { usePathname, useSearchParams } from "next/navigation";
import type { ClienteResumenDto, ConsultaClientes } from "../../contracts";
import { ajustarPagina } from "../../domain/page-range";
import { useCliente, useClientes, useUbicacionesClientes } from "../hooks/use-clientes";
import {
  CLIENTES_POR_PAGINA,
  ClientesContext,
  type ClientesContextValue,
  type ModoSheetCliente,
} from "../lib/clientes-context";
import type { FiltroTipoCliente } from "../lib/formato-clientes";
import type { FiltroUbicacionValor } from "./lista-ubicaciones-filtro";

function sincronizarClienteEnUrl(
  pathname: string,
  searchParams: URLSearchParams,
  id: string | null
) {
  const params = new URLSearchParams(searchParams.toString());
  if (id) {
    params.set("cliente", id);
  } else {
    params.delete("cliente");
  }
  const queryString = params.toString();
  const nextUrl = queryString ? `${pathname}?${queryString}` : pathname;
  window.history.replaceState(null, "", nextUrl);
}

export function ClientesProvider({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const clienteIdUrl = searchParams.get("cliente");

  const [busqueda, setBusquedaState] = useState("");
  const [busquedaDebounced, setBusquedaDebounced] = useState("");
  const [tipo, setTipoState] = useState<FiltroTipoCliente>("todos");
  const [ubicacion, setUbicacionState] = useState<FiltroUbicacionValor>({});
  const [soloConsentimiento, setSoloConsentimiento] = useState(false);
  const [pagina, setPagina] = useState(1);

  const [prevClienteIdUrl, setPrevClienteIdUrl] = useState<string | null>(
    clienteIdUrl
  );
  const [clienteIdLocal, setClienteIdLocal] = useState<string | null>(
    clienteIdUrl
  );
  const [modoSheet, setModoSheet] = useState<ModoSheetCliente>("view");
  const [archivarAbierto, setArchivarAbierto] = useState(false);

  if (clienteIdUrl !== prevClienteIdUrl) {
    setPrevClienteIdUrl(clienteIdUrl);
    setClienteIdLocal(clienteIdUrl);
  }

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setBusquedaDebounced(busqueda.trim());
      setPagina(1);
    }, 300);
    return () => window.clearTimeout(timer);
  }, [busqueda]);

  const consulta: ConsultaClientes = useMemo(
    () => ({
      q: busquedaDebounced || undefined,
      tipo: tipo === "todos" ? undefined : tipo,
      consentimiento: soloConsentimiento ? "SI" : undefined,
      municipio: ubicacion?.municipio,
      barrio: ubicacion?.barrio,
      pagina,
      porPagina: CLIENTES_POR_PAGINA,
    }),
    [busquedaDebounced, pagina, soloConsentimiento, tipo, ubicacion]
  );

  const { data, isLoading, isFetching, isPlaceholderData, isError, error, refetch } =
    useClientes(consulta);
  const { data: ubicaciones } = useUbicacionesClientes();

  const clientes = useMemo(() => data?.items ?? [], [data?.items]);
  const total = data?.total ?? 0;

  if (data && !isPlaceholderData) {
    const paginaValida = ajustarPagina(pagina, total, CLIENTES_POR_PAGINA);
    if (paginaValida !== pagina) setPagina(paginaValida);
  }

  // Una página vacía provisional no significa que no haya clientes.
  const cargandoLista =
    isLoading || (clientes.length === 0 && (isPlaceholderData || total > 0));

  const clienteEnLista = useMemo(
    () => clientes.find((item) => item.id === clienteIdLocal) ?? null,
    [clientes, clienteIdLocal]
  );

  const clienteDetalleQuery = useCliente(clienteIdLocal ?? "");

  const clienteSeleccionado =
    clienteDetalleQuery.data ?? clienteEnLista;

  const cargandoDetalle = Boolean(
    clienteIdLocal &&
      !clienteSeleccionado &&
      (clienteDetalleQuery.isLoading || clienteDetalleQuery.isFetching)
  );

  const hayFiltrosActivos = Boolean(
    busquedaDebounced ||
      tipo !== "todos" ||
      soloConsentimiento ||
      ubicacion.municipio ||
      ubicacion.barrio
  );

  const setBusqueda = useCallback((valor: string) => {
    setBusquedaState(valor);
  }, []);

  const setTipo = useCallback((valor: FiltroTipoCliente) => {
    setTipoState(valor);
    setPagina(1);
  }, []);

  const setUbicacion = useCallback((valor: FiltroUbicacionValor) => {
    setUbicacionState(valor);
    setPagina(1);
  }, []);

  const toggleSoloConsentimiento = useCallback(() => {
    setSoloConsentimiento((prev) => !prev);
    setPagina(1);
  }, []);

  const limpiarFiltros = useCallback(() => {
    setBusquedaState("");
    setBusquedaDebounced("");
    setTipoState("todos");
    setUbicacionState({});
    setSoloConsentimiento(false);
    setPagina(1);
  }, []);

  const abrirDetalle = useCallback(
    (cliente: ClienteResumenDto) => {
      setClienteIdLocal(cliente.id);
      setModoSheet("view");
      sincronizarClienteEnUrl(pathname, searchParams, cliente.id);
    },
    [pathname, searchParams]
  );

  const cerrarDetalle = useCallback(() => {
    setClienteIdLocal(null);
    setModoSheet("view");
    setArchivarAbierto(false);
    sincronizarClienteEnUrl(pathname, searchParams, null);
  }, [pathname, searchParams]);

  const abrirArchivar = useCallback(() => {
    setArchivarAbierto(true);
  }, []);

  const cerrarArchivar = useCallback(() => {
    setArchivarAbierto(false);
  }, []);

  const value: ClientesContextValue = useMemo(
    () => ({
      state: {
        busqueda,
        busquedaDebounced,
        tipo,
        ubicacion,
        soloConsentimiento,
        hayFiltrosActivos,
        pagina,
        clientes,
        totalFiltrados: total,
        resumen: data?.resumen,
        ubicaciones: ubicaciones ?? { municipios: [], barrios: [] },
        isLoading: cargandoLista,
        isFetching,
        isError,
        error,
        clienteSeleccionado,
        cargandoDetalle,
        modoSheet,
        archivarAbierto,
      },
      actions: {
        setBusqueda,
        setTipo,
        setUbicacion,
        toggleSoloConsentimiento,
        limpiarFiltros,
        setPagina,
        recargar: () => void refetch(),
        abrirDetalle,
        cerrarDetalle,
        setModoSheet,
        abrirArchivar,
        cerrarArchivar,
      },
      meta: {
        hayOverlaySuperior:
          Boolean(clienteSeleccionado) || cargandoDetalle || archivarAbierto,
      },
    }),
    [
      archivarAbierto,
      busqueda,
      busquedaDebounced,
      cargandoDetalle,
      cerrarArchivar,
      cerrarDetalle,
      clienteSeleccionado,
      cargandoLista,
      clientes,
      data?.resumen,
      error,
      hayFiltrosActivos,
      isError,
      isFetching,
      limpiarFiltros,
      modoSheet,
      abrirArchivar,
      abrirDetalle,
      pagina,
      refetch,
      setBusqueda,
      setTipo,
      setUbicacion,
      soloConsentimiento,
      tipo,
      toggleSoloConsentimiento,
      total,
      ubicacion,
      ubicaciones,
    ]
  );

  return <ClientesContext value={value}>{children}</ClientesContext>;
}

export function useClientesContext(): ClientesContextValue {
  const ctx = use(ClientesContext);
  if (!ctx) {
    throw new Error(
      "useClientesContext debe usarse dentro de un ClientesProvider."
    );
  }
  return ctx;
}

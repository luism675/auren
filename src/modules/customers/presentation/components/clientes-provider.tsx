"use client";

import type { ReactNode } from "react";
import { use, useCallback, useEffect, useMemo, useState } from "react";
import { usePathname, useSearchParams } from "next/navigation";
import type { ClienteResumenDto, FiltrosClientes } from "../../contracts";
import { useCliente, useClientes } from "../hooks/use-clientes";
import {
  ClientesContext,
  type ClientesContextValue,
  type ModoSheetCliente,
  paginarClientes,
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
    }, 200);
    return () => window.clearTimeout(timer);
  }, [busqueda]);

  const filtros: FiltrosClientes = useMemo(
    () => ({
      q: busquedaDebounced || undefined,
      tipo: tipo === "todos" ? undefined : tipo,
      consentimiento: soloConsentimiento ? "SI" : undefined,
      municipio: ubicacion?.municipio,
      barrio: ubicacion?.barrio,
    }),
    [busquedaDebounced, soloConsentimiento, tipo, ubicacion]
  );

  const { data, isLoading, isFetching, isError, error, refetch } =
    useClientes(filtros);

  const clientes = useMemo(() => data?.items ?? [], [data?.items]);
  const {
    totalPaginas,
    paginaSegura,
    items: clientesPaginados,
  } = useMemo(() => paginarClientes(clientes, pagina), [clientes, pagina]);

  const clienteEnLista = useMemo(
    () => clientes.find((item) => item.id === clienteIdLocal) ?? null,
    [clientes, clienteIdLocal]
  );

  const clienteDetalleQuery = useCliente(
    clienteIdLocal && !clienteEnLista ? clienteIdLocal : ""
  );

  const clienteSeleccionado =
    clienteEnLista ?? clienteDetalleQuery.data ?? null;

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
    setPagina(1);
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
        pagina: paginaSegura,
        totalPaginas,
        clientes,
        clientesPaginados,
        totalFiltrados: data?.total ?? clientes.length,
        resumen: data?.resumen,
        ubicaciones: data?.ubicaciones ?? { municipios: [], barrios: [] },
        isLoading,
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
      clientes,
      clientesPaginados,
      data?.resumen,
      data?.total,
      data?.ubicaciones,
      error,
      hayFiltrosActivos,
      isError,
      isFetching,
      isLoading,
      limpiarFiltros,
      modoSheet,
      abrirArchivar,
      abrirDetalle,
      paginaSegura,
      refetch,
      setBusqueda,
      setTipo,
      setUbicacion,
      soloConsentimiento,
      tipo,
      toggleSoloConsentimiento,
      totalPaginas,
      ubicacion,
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

"use client";

import { createContext, use, useEffect, useId, useState, type ReactNode } from "react";
import type { ClientePorVencerDto, ReferidoDto, ValoracionDto } from "../../contracts";
import {
  useMarcarValoracionAtendida,
  usePorVencer,
  useReferidos,
  useResumenRetencion,
  useValoraciones,
} from "../hooks/use-retencion";
import type {
  FiltroEstadoReferido,
  FiltroValoracion,
  TabRetencion,
  VentanaPorVencer,
} from "../lib/formato-retencion";
import type { RetencionContextValue } from "../lib/retencion-context";
import { POR_PAGINA_DEFECTO } from "@/shared/application/pagination";
import { ApiError } from "@/shared/presentation/api-client";
import { toast } from "@/shared/presentation/ui/toast";

const RetencionContext = createContext<RetencionContextValue | null>(null);

/** Prefiere la fila recién cargada; si ya no está en la página, conserva la que se abrió. */
function masReciente<T extends { id: string }>(abierto: T | null, filas: T[]): T | null {
  return abierto && (filas.find((fila) => fila.id === abierto.id) ?? abierto);
}

export function useRetencion(): RetencionContextValue {
  const ctx = use(RetencionContext);
  if (!ctx) {
    throw new Error("useRetencion debe usarse dentro de RetencionProvider");
  }
  return ctx;
}

export function RetencionProvider({ children }: { children: ReactNode }) {
  const searchInputId = useId();

  const [tab, setTabState] = useState<TabRetencion>("por-vencer");
  const [busqueda, setBusquedaState] = useState("");
  const [busquedaDebounced, setBusquedaDebounced] = useState("");
  const [ventana, setVentanaState] = useState<VentanaPorVencer>("TODOS");
  const [filtroValoracion, setFiltroValoracionState] = useState<FiltroValoracion>("TODAS");
  const [estadoReferido, setEstadoReferidoState] = useState<FiltroEstadoReferido>("TODOS");
  const [pagina, setPagina] = useState(1);
  const [atendiendoId, setAtendiendoId] = useState<string | null>(null);
  // Se guarda el registro completo: el detalle sigue abierto aunque su fila salga de la página.
  const [porVencerAbierto, setPorVencerAbierto] = useState<ClientePorVencerDto | null>(null);
  const [valoracionAbierta, setValoracionAbierta] = useState<ValoracionDto | null>(null);
  const [referidoAbierto, setReferidoAbierto] = useState<ReferidoDto | null>(null);

  useEffect(() => {
    if (busqueda === busquedaDebounced) return;
    const timer = setTimeout(() => {
      setBusquedaDebounced(busqueda);
      setPagina(1);
    }, 300);
    return () => clearTimeout(timer);
  }, [busqueda, busquedaDebounced]);

  const comunes = {
    q: busquedaDebounced.trim() || undefined,
    pagina,
    porPagina: POR_PAGINA_DEFECTO,
  };
  const resumenQuery = useResumenRetencion();
  const porVencerQuery = usePorVencer({ ...comunes, ventana }, { enabled: tab === "por-vencer" });
  const valoracionesQuery = useValoraciones(
    { ...comunes, filtro: filtroValoracion },
    { enabled: tab === "valoraciones" },
  );
  const referidosQuery = useReferidos(
    { ...comunes, estado: estadoReferido },
    { enabled: tab === "referidos" },
  );
  const marcarAtendida = useMarcarValoracionAtendida();

  const activeQuery =
    tab === "por-vencer"
      ? porVencerQuery
      : tab === "valoraciones"
        ? valoracionesQuery
        : referidosQuery;

  // Si la página quedó fuera de rango (p. ej. al atender la última fila), vuelve a la última válida.
  const ultimaPagina = Math.max(1, Math.ceil((activeQuery.data?.total ?? 0) / POR_PAGINA_DEFECTO));
  const fueraDeRango =
    activeQuery.isSuccess && !activeQuery.isPlaceholderData && pagina > ultimaPagina;
  if (fueraDeRango) setPagina(ultimaPagina);

  const porVencerPagina = porVencerQuery.data?.items ?? [];
  const valoracionesPagina = valoracionesQuery.data?.items ?? [];
  const referidosPagina = referidosQuery.data?.items ?? [];

  const hayFiltros =
    tab === "por-vencer"
      ? Boolean(busqueda.trim() || ventana !== "TODOS")
      : tab === "valoraciones"
        ? Boolean(busqueda.trim() || filtroValoracion !== "TODAS")
        : Boolean(busqueda.trim() || estadoReferido !== "TODOS");

  const errorMensaje =
    activeQuery.error instanceof Error && activeQuery.error.message
      ? activeQuery.error.message
      : "No pudimos cargar los datos de retención. Revisa tu conexión e intenta de nuevo.";

  async function atenderValoracion(valoracion: ValoracionDto) {
    setAtendiendoId(valoracion.id);
    try {
      const atendida = await marcarAtendida.mutateAsync(valoracion.id);
      setValoracionAbierta((abierta) => (abierta?.id === atendida.id ? atendida : abierta));
      toast.success("Valoración marcada como atendida");
    } catch (error) {
      toast.error(
        error instanceof ApiError
          ? error.message
          : "No pudimos marcar la valoración como atendida. Revisa tu conexión e intenta de nuevo.",
      );
    } finally {
      setAtendiendoId(null);
    }
  }

  const value: RetencionContextValue = {
    state: {
      tab,
      busqueda,
      ventana,
      filtroValoracion,
      estadoReferido,
      pagina,
      hayFiltros,
      resumen: resumenQuery.data,
      porVencerTotal: porVencerQuery.data?.total ?? 0,
      porVencerPagina,
      valoracionesTotal: valoracionesQuery.data?.total ?? 0,
      valoracionesPagina,
      referidosTotal: referidosQuery.data?.total ?? 0,
      referidosPagina,
      selectedPorVencer: masReciente(porVencerAbierto, porVencerPagina),
      selectedValoracion: masReciente(valoracionAbierta, valoracionesPagina),
      selectedReferido: masReciente(referidoAbierto, referidosPagina),
      atendiendoId,
      isLoadingResumen: resumenQuery.isLoading,
      isErrorResumen: resumenQuery.isError,
      isLoadingTabla:
        activeQuery.isLoading ||
        (activeQuery.isPlaceholderData && activeQuery.data?.items.length === 0),
      isPlaceholderData: activeQuery.isPlaceholderData,
      isError: activeQuery.isError,
      errorMensaje,
    },
    actions: {
      setTab(next) {
        setTabState(next);
        setBusquedaState("");
        setBusquedaDebounced("");
        setPagina(1);
        setPorVencerAbierto(null);
        setValoracionAbierta(null);
        setReferidoAbierto(null);
      },
      setBusqueda(next) {
        setBusquedaState(next);
      },
      limpiarBusqueda() {
        setBusquedaState("");
        setBusquedaDebounced("");
        setPagina(1);
      },
      setVentana(next) {
        setVentanaState(next);
        setPagina(1);
      },
      setFiltroValoracion(next) {
        setFiltroValoracionState(next);
        setPagina(1);
      },
      setEstadoReferido(next) {
        setEstadoReferidoState(next);
        setPagina(1);
      },
      setPagina(next) {
        setPagina(next);
      },
      limpiarFiltros() {
        setBusquedaState("");
        setBusquedaDebounced("");
        setPagina(1);
        if (tab === "por-vencer") setVentanaState("TODOS");
        else if (tab === "valoraciones") setFiltroValoracionState("TODAS");
        else setEstadoReferidoState("TODOS");
      },
      abrirPorVencer(item) {
        setPorVencerAbierto(item);
      },
      cerrarPorVencer() {
        setPorVencerAbierto(null);
      },
      abrirValoracion(valoracion) {
        setValoracionAbierta(valoracion);
      },
      cerrarValoracion() {
        setValoracionAbierta(null);
      },
      abrirReferido(referido) {
        setReferidoAbierto(referido);
      },
      cerrarReferido() {
        setReferidoAbierto(null);
      },
      atenderValoracion,
      reintentar() {
        void activeQuery.refetch();
      },
      reintentarResumen() {
        void resumenQuery.refetch();
      },
    },
    meta: {
      porPagina: POR_PAGINA_DEFECTO,
      searchInputId,
    },
  };

  return <RetencionContext value={value}>{children}</RetencionContext>;
}

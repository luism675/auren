"use client";

import { createContext, use, useEffect, useId, useMemo, useState, type ReactNode } from "react";
import type {
  FiltrosPorVencer,
  FiltrosReferidos,
  FiltrosValoraciones,
  ValoracionDto,
} from "../../contracts";
import {
  useMarcarValoracionAtendida,
  usePorVencer,
  useReferidos,
  useValoraciones,
} from "../hooks/use-retencion";
import type {
  FiltroEstadoReferido,
  FiltroValoracion,
  TabRetencion,
  VentanaPorVencer,
} from "../lib/formato-retencion";
import {
  paginarListaRetencion,
  RETENCION_POR_PAGINA,
  type RetencionContextValue,
} from "../lib/retencion-context";
import { ApiError } from "@/shared/presentation/api-client";
import { toast } from "@/shared/presentation/ui/toast";

const RetencionContext = createContext<RetencionContextValue | null>(null);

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
  const [selectedPorVencerId, setSelectedPorVencerId] = useState<string | null>(null);
  const [selectedValoracionId, setSelectedValoracionId] = useState<string | null>(null);
  const [selectedReferidoId, setSelectedReferidoId] = useState<string | null>(null);

  useEffect(() => {
    const timer = setTimeout(() => setBusquedaDebounced(busqueda), 200);
    return () => clearTimeout(timer);
  }, [busqueda]);

  const qActivo = busquedaDebounced.trim() || undefined;
  const filtrosPorVencer = useMemo<FiltrosPorVencer>(
    () => ({ q: tab === "por-vencer" ? qActivo : undefined, ventana }),
    [tab, qActivo, ventana],
  );
  const filtrosValoraciones = useMemo<FiltrosValoraciones>(
    () => ({ q: tab === "valoraciones" ? qActivo : undefined, filtro: filtroValoracion }),
    [tab, qActivo, filtroValoracion],
  );
  const filtrosReferidos = useMemo<FiltrosReferidos>(
    () => ({ q: tab === "referidos" ? qActivo : undefined, estado: estadoReferido }),
    [tab, qActivo, estadoReferido],
  );

  const porVencerQuery = usePorVencer(filtrosPorVencer, { enabled: tab === "por-vencer" });
  const valoracionesQuery = useValoraciones(filtrosValoraciones, {
    enabled: tab === "valoraciones",
  });
  const referidosQuery = useReferidos(filtrosReferidos, { enabled: tab === "referidos" });
  const marcarAtendida = useMarcarValoracionAtendida();

  const activeQuery =
    tab === "por-vencer"
      ? porVencerQuery
      : tab === "valoraciones"
        ? valoracionesQuery
        : referidosQuery;

  const resumen =
    activeQuery.data?.resumen ??
    porVencerQuery.data?.resumen ??
    valoracionesQuery.data?.resumen ??
    referidosQuery.data?.resumen;

  const porVencerItems = useMemo(
    () => porVencerQuery.data?.items ?? [],
    [porVencerQuery.data?.items],
  );
  const valoracionesItems = useMemo(
    () => valoracionesQuery.data?.items ?? [],
    [valoracionesQuery.data?.items],
  );
  const referidosItems = useMemo(
    () => referidosQuery.data?.items ?? [],
    [referidosQuery.data?.items],
  );

  const { paginaActual: paginaPorVencer, itemsPagina: porVencerPagina } = useMemo(
    () => paginarListaRetencion(porVencerItems, pagina),
    [porVencerItems, pagina],
  );
  const { paginaActual: paginaValoraciones, itemsPagina: valoracionesPagina } = useMemo(
    () => paginarListaRetencion(valoracionesItems, pagina),
    [valoracionesItems, pagina],
  );
  const { paginaActual: paginaReferidos, itemsPagina: referidosPagina } = useMemo(
    () => paginarListaRetencion(referidosItems, pagina),
    [referidosItems, pagina],
  );

  const paginaActual =
    tab === "por-vencer"
      ? paginaPorVencer
      : tab === "valoraciones"
        ? paginaValoraciones
        : paginaReferidos;

  const selectedPorVencer = useMemo(
    () =>
      selectedPorVencerId
        ? (porVencerItems.find((item) => item.id === selectedPorVencerId) ?? null)
        : null,
    [porVencerItems, selectedPorVencerId],
  );
  const selectedValoracion = useMemo(
    () =>
      selectedValoracionId
        ? (valoracionesItems.find((item) => item.id === selectedValoracionId) ?? null)
        : null,
    [valoracionesItems, selectedValoracionId],
  );
  const selectedReferido = useMemo(
    () =>
      selectedReferidoId
        ? (referidosItems.find((item) => item.id === selectedReferidoId) ?? null)
        : null,
    [referidosItems, selectedReferidoId],
  );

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
      await marcarAtendida.mutateAsync(valoracion.id);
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
      paginaActual,
      hayFiltros,
      resumen,
      porVencerTotal: porVencerItems.length,
      porVencerPagina,
      valoracionesTotal: valoracionesItems.length,
      valoracionesPagina,
      referidosTotal: referidosItems.length,
      referidosPagina,
      selectedPorVencer,
      selectedValoracion,
      selectedReferido,
      atendiendoId,
      isLoadingResumen: !resumen && activeQuery.isLoading,
      isLoadingTabla: activeQuery.isLoading,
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
        setSelectedPorVencerId(null);
        setSelectedValoracionId(null);
        setSelectedReferidoId(null);
      },
      setBusqueda(next) {
        setBusquedaState(next);
        setPagina(1);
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
      abrirPorVencer(id) {
        setSelectedPorVencerId(id);
      },
      cerrarPorVencer() {
        setSelectedPorVencerId(null);
      },
      abrirValoracion(id) {
        setSelectedValoracionId(id);
      },
      cerrarValoracion() {
        setSelectedValoracionId(null);
      },
      abrirReferido(id) {
        setSelectedReferidoId(id);
      },
      cerrarReferido() {
        setSelectedReferidoId(null);
      },
      atenderValoracion,
      reintentar() {
        void activeQuery.refetch();
      },
    },
    meta: {
      porPagina: RETENCION_POR_PAGINA,
      searchInputId,
    },
  };

  return <RetencionContext value={value}>{children}</RetencionContext>;
}

"use client";

import { useEffect, useMemo, useState } from "react";
import type { Rol } from "@/shared/application/actor";
import type {
  AccionAuditoria,
  FiltrosLogs,
  FiltrosSesiones,
  ModuloAuditoria,
} from "../../contracts";

const ESPERA_BUSQUEDA_MS = 300;

export type TabAuditoria = "logs" | "sesiones";

/** Pestaña, filtros y página. Cambiar la pestaña o cualquier filtro vuelve a la página 1. */
export function useFiltrosAuditoria() {
  const [tab, setTab] = useState<TabAuditoria>("logs");
  const [busqueda, setBusqueda] = useState("");
  const [q, setQ] = useState("");
  const [rol, setRol] = useState<Rol | "TODOS">("TODOS");
  const [accion, setAccion] = useState<AccionAuditoria | "TODOS">("TODOS");
  const [modulo, setModulo] = useState<ModuloAuditoria | "TODOS">("TODOS");
  const [soloActivas, setSoloActivas] = useState(false);
  const [pagina, setPagina] = useState(1);

  useEffect(() => {
    const texto = busqueda.trim();
    if (texto === q) return;
    const timer = setTimeout(() => {
      setQ(texto);
      setPagina(1);
    }, ESPERA_BUSQUEDA_MS);
    return () => clearTimeout(timer);
  }, [busqueda, q]);

  function desdePrimeraPagina<T>(set: (valor: T) => void) {
    return (valor: T) => {
      set(valor);
      setPagina(1);
    };
  }

  function limpiarBusqueda() {
    setBusqueda("");
    setQ("");
    setPagina(1);
  }

  function limpiarFiltros() {
    limpiarBusqueda();
    setRol("TODOS");
    if (tab === "logs") {
      setAccion("TODOS");
      setModulo("TODOS");
    } else {
      setSoloActivas(false);
    }
  }

  const filtrosLogs = useMemo<FiltrosLogs>(
    () => ({ q, rol, accion, modulo }),
    [q, rol, accion, modulo],
  );
  const filtrosSesiones = useMemo<FiltrosSesiones>(
    () => ({ q, rol, soloActivas }),
    [q, rol, soloActivas],
  );
  const hayComunes = busqueda.trim().length > 0 || rol !== "TODOS";

  return {
    tab,
    setTab: desdePrimeraPagina(setTab),
    busqueda,
    setBusqueda,
    rol,
    setRol: desdePrimeraPagina(setRol),
    accion,
    setAccion: desdePrimeraPagina(setAccion),
    modulo,
    setModulo: desdePrimeraPagina(setModulo),
    soloActivas,
    setSoloActivas: desdePrimeraPagina(setSoloActivas),
    pagina,
    setPagina,
    limpiarBusqueda,
    limpiarFiltros,
    filtrosLogs,
    filtrosSesiones,
    hayFiltros:
      hayComunes || (tab === "logs" ? accion !== "TODOS" || modulo !== "TODOS" : soloActivas),
  };
}

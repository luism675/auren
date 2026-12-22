"use client";

import { useEffect, useState } from "react";

/** Devuelve el valor cuando deja de cambiar durante `ms`, para no consultar en cada tecla. */
export function useValorDiferido<T>(valor: T, ms = 300): T {
  const [diferido, setDiferido] = useState(valor);
  useEffect(() => {
    const timer = window.setTimeout(() => setDiferido(valor), ms);
    return () => window.clearTimeout(timer);
  }, [valor, ms]);
  return diferido;
}

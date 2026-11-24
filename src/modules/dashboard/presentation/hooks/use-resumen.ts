"use client";

import { useState } from "react";
import { crearResumenDemo, type ResumenVista } from "../mock/resumen-demo";

export interface ResumenHook {
  data: ResumenVista | null;
  isLoading: boolean;
}

/**
 * Datos de la vista mientras no exista backend.
 * No se simula latencia: `isLoading` queda en `false`, pero la forma del hook ya es la de
 * un `useQuery`. Cuando exista `/api/resumen`, solo cambia este archivo.
 */
export function useResumen(): ResumenHook {
  const [data] = useState<ResumenVista | null>(crearResumenDemo);
  return { data, isLoading: false };
}

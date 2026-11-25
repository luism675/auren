"use client";

import { useEffect } from "react";

/** Reporta la ruta activa al backend al navegar y cada 5 minutos para controlar inactividad. */
export function useActividadSesion(pathname: string | null): void {
  useEffect(() => {
    if (!pathname) return;
    const reportar = () => {
      void fetch("/api/auth/actividad", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ruta: pathname }),
      }).catch(() => {});
    };
    reportar();
    const timer = window.setInterval(reportar, 5 * 60 * 1000);
    return () => window.clearInterval(timer);
  }, [pathname]);
}

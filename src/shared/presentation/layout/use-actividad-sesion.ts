"use client";

import { useEffect } from "react";

const INTERVALO_ACTIVIDAD_MS = 5 * 60 * 1000;
const INTERVALO_REFRESH_MS = 30 * 60 * 1000;

/** Reporta la ruta activa y refresca la sesión periódicamente; redirige si expiró. */
export function useActividadSesion(pathname: string | null): void {
  useEffect(() => {
    if (!pathname) return;
    let cancelado = false;

    const reportar = async () => {
      try {
        const res = await fetch("/api/auth/actividad", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          credentials: "same-origin",
          body: JSON.stringify({ ruta: pathname }),
        });
        if (res.status === 401 && !cancelado) {
          window.location.replace("/iniciar-sesion");
        }
      } catch {
        // Error transitorio de red; se reintentará en el siguiente intervalo.
      }
    };

    void reportar();
    const timer = window.setInterval(() => void reportar(), INTERVALO_ACTIVIDAD_MS);
    return () => {
      cancelado = true;
      window.clearInterval(timer);
    };
  }, [pathname]);

  useEffect(() => {
    let cancelado = false;

    const refrescar = async () => {
      try {
        const res = await fetch("/api/auth/refresh", {
          method: "POST",
          credentials: "same-origin",
        });
        if (res.status === 401 && !cancelado) {
          window.location.replace("/iniciar-sesion");
        }
      } catch {
        // Error transitorio de red; no cerrar sesión si está offline momentáneamente.
      }
    };

    const timer = window.setInterval(() => void refrescar(), INTERVALO_REFRESH_MS);
    return () => {
      cancelado = true;
      window.clearInterval(timer);
    };
  }, []);
}

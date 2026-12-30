"use client";

import { createContext, use, useState, type ReactNode } from "react";
import { flushSync } from "react-dom";
import { COOKIE_TEMA, guardarPreferencia, type Tema } from "./preferencias-panel";

interface TemaContextValue {
  tema: Tema;
  /** Cambia el tema; el modo oscuro se extiende desde `origen` y se recoge hacia él. */
  alternarTema: (origen: HTMLElement) => void;
}

const TemaContext = createContext<TemaContextValue | null>(null);

/** Misma duración y curva que el deslizamiento del interruptor en globals.css. */
const DURACION_WIPE_MS = 550;
const CURVA_WIPE = "cubic-bezier(0.77, 0, 0.175, 1)";

export function useTema(): TemaContextValue {
  const contexto = use(TemaContext);
  if (!contexto) throw new Error("useTema debe usarse dentro de TemaProvider");
  return contexto;
}

/** `data-tema` activa los tokens oscuros en :root (ver globals.css). El portal del cliente no lo monta. */
export function TemaProvider({ temaInicial, children }: { temaInicial: Tema; children: ReactNode }) {
  const [tema, setTema] = useState(temaInicial);

  function alternarTema(origen: HTMLElement) {
    const siguiente: Tema = tema === "oscuro" ? "claro" : "oscuro";
    guardarPreferencia(COOKIE_TEMA, siguiente);

    const sinMovimiento = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (sinMovimiento || typeof document.startViewTransition !== "function") {
      setTema(siguiente);
      return;
    }

    const caja = origen.getBoundingClientRect();
    const x = caja.left + caja.width / 2;
    const y = caja.top + caja.height / 2;
    const radio = Math.hypot(
      Math.max(x, window.innerWidth - x),
      Math.max(y, window.innerHeight - y),
    );
    const recogido = `circle(0px at ${x}px ${y}px)`;
    const extendido = `circle(${radio}px at ${x}px ${y}px)`;

    const raiz = document.documentElement;
    raiz.dataset.wipe = siguiente;
    let recorte: Animation | undefined;
    const transicion = document.startViewTransition(() => flushSync(() => setTema(siguiente)));

    transicion.ready
      .then(() => {
        const haciaOscuro = siguiente === "oscuro";
        recorte = raiz.animate(
          { clipPath: haciaOscuro ? [recogido, extendido] : [extendido, recogido] },
          {
            duration: DURACION_WIPE_MS,
            easing: CURVA_WIPE,
            fill: "both",
            pseudoElement: `::view-transition-${haciaOscuro ? "new" : "old"}(root)`,
          },
        );
      })
      .catch(() => {
        // El navegador omitió la animación (pestaña oculta u otro cambio en curso): el tema ya quedó aplicado.
      });

    void transicion.finished.finally(() => {
      // Con fill "both" seguiría viva y recortaría la capa del próximo cambio.
      recorte?.cancel();
      // Un segundo clic reemplaza la transición; solo la última limpia el estado.
      if (raiz.dataset.wipe === siguiente) delete raiz.dataset.wipe;
    });
  }

  return (
    <TemaContext value={{ tema, alternarTema }}>
      <div data-tema={tema} className="contents">
        {children}
      </div>
    </TemaContext>
  );
}

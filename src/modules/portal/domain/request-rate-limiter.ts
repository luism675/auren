export interface LimiteSolicitudes {
  maximo: number;
  ventanaMs: number;
}

export type AccionPortal = "lectura" | "escritura" | "crearOrden";

const MINUTO_MS = 60 * 1000;

/**
 * Límites de los endpoints públicos del portal, con un contador por acción.
 * El de IP es más alto porque varios clientes pueden compartir la misma red.
 */
export const LIMITES_PORTAL: Record<
  AccionPortal,
  { porIp: LimiteSolicitudes; porToken: LimiteSolicitudes }
> = {
  lectura: {
    porIp: { maximo: 120, ventanaMs: MINUTO_MS },
    porToken: { maximo: 60, ventanaMs: MINUTO_MS },
  },
  escritura: {
    porIp: { maximo: 40, ventanaMs: 15 * MINUTO_MS },
    porToken: { maximo: 10, ventanaMs: 15 * MINUTO_MS },
  },
  crearOrden: {
    porIp: { maximo: 20, ventanaMs: 60 * MINUTO_MS },
    porToken: { maximo: 5, ventanaMs: 60 * MINUTO_MS },
  },
};

/** Puerto que cuenta una solicitud y dice si cabe en el límite de su clave. */
export interface RequestRateLimiter {
  consumir(
    clave: string,
    limite: LimiteSolicitudes,
    ahora: Date,
  ): Promise<{ permitido: boolean; reintentarEnSegundos: number }>;
}

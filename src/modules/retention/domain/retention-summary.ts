import type { ClientePorVencer } from "./expiring-client";
import type { Valoracion } from "./rating";
import type { Referido } from "./referral";

export interface RetencionResumen {
  porVencerTotal: number;
  vencidosCount: number;
  inconformesSinAtender: number;
  puntajePromedio: number | null;
  referidosActivos: number;
  referidosConvertidos: number;
}

/** Calcula los indicadores agregados de retención a partir de las entidades del dominio. */
export function calcularResumenRetencion(
  porVencer: readonly ClientePorVencer[],
  valoraciones: readonly Valoracion[],
  referidos: readonly Referido[],
): RetencionResumen {
  const conPuntaje = valoraciones.filter((v) => v.puntaje !== null);
  const sumaPuntajes = conPuntaje.reduce((acc, v) => acc + (v.puntaje ?? 0), 0);

  return {
    porVencerTotal: porVencer.length,
    vencidosCount: porVencer.filter((c) => c.estaVencido()).length,
    inconformesSinAtender: valoraciones.filter((v) => !v.estaAtendida() && v.esInconforme()).length,
    puntajePromedio:
      conPuntaje.length > 0 ? Math.round((sumaPuntajes / conPuntaje.length) * 10) / 10 : null,
    referidosActivos: referidos.filter((r) => r.esActivo()).length,
    referidosConvertidos: referidos.filter((r) => r.esConvertido()).length,
  };
}

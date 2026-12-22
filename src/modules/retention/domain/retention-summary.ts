export interface RetencionResumen {
  porVencerTotal: number;
  vencidosCount: number;
  inconformesSinAtender: number;
  puntajePromedio: number | null;
  referidosActivos: number;
  referidosConvertidos: number;
}

/** Puerto de lectura de los indicadores agregados de retención. */
export interface RetencionResumenRepository {
  obtener(): Promise<RetencionResumen>;
}

/** Promedio con un decimal, o null si nadie ha puntuado. */
export function promedioPuntajes(suma: number, cantidad: number): number | null {
  return cantidad > 0 ? Math.round((suma / cantidad) * 10) / 10 : null;
}

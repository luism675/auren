const DAY_MS = 86_400_000;

const bogotaDayFormatter = new Intl.DateTimeFormat("en-CA", {
  timeZone: "America/Bogota",
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
});

/** Retorna la fecha calendario `YYYY-MM-DD` en la zona horaria America/Bogota. */
export function bogotaDayKey(date: Date): string {
  return bogotaDayFormatter.format(date);
}

/**
 * Parsea fechas enviadas desde formularios o APIs asumiendo zona horaria de Colombia (-05:00)
 * cuando llegan sin desplazamiento explícito. Devuelve `null` si no es válida.
 */
export function parseFechaColombia(raw: string): Date | null {
  const trimmed = raw.trim();
  if (!trimmed) return null;

  if (/^\d{4}-\d{2}-\d{2}$/.test(trimmed)) {
    const parsed = new Date(`${trimmed}T12:00:00-05:00`);
    if (Number.isNaN(parsed.getTime()) || bogotaDayKey(parsed) !== trimmed) {
      return null;
    }
    return parsed;
  }

  const normalized = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(trimmed)
    ? `${trimmed}:00-05:00`
    : trimmed;

  const parsed = new Date(normalized);
  return Number.isNaN(parsed.getTime()) ? null : parsed;
}

function dayKeyToUtcMs(dayKey: string): number {
  const [y, m, d] = dayKey.split("-").map(Number);
  return Date.UTC(y ?? 0, (m ?? 1) - 1, d ?? 1);
}

/** Calcula los días calendario de diferencia (`objetivo - referencia`) en America/Bogota. */
export function diferenciaDiasBogota(objetivo: Date, referencia: Date): number {
  const objMs = dayKeyToUtcMs(bogotaDayKey(objetivo));
  const refMs = dayKeyToUtcMs(bogotaDayKey(referencia));
  return Math.round((objMs - refMs) / DAY_MS);
}

/** Retorna una nueva fecha sumando `dias` días calendario en UTC. */
export function sumarDias(base: Date, dias: number): Date {
  return new Date(base.getTime() + dias * DAY_MS);
}

/** Construye un ISO UTC para un desplazamiento en días y hora fija en America/Bogota. */
export function bogotaOffsetIso(base: Date, daysOffset: number, hour = 10): string {
  const target = sumarDias(base, daysOffset);
  const day = bogotaDayKey(target);
  const hh = String(hour).padStart(2, "0");
  return new Date(`${day}T${hh}:00:00-05:00`).toISOString();
}

/** Inicio (incluido) y fin (excluido) del día de Bogotá que contiene la fecha. */
export function rangoDiaBogota(date: Date): { desde: Date; hasta: Date } {
  const desde = new Date(`${bogotaDayKey(date)}T00:00:00-05:00`);
  return { desde, hasta: new Date(desde.getTime() + 24 * 60 * 60 * 1000) };
}

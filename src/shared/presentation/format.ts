const copFormatter = new Intl.NumberFormat("es-CO", {
  style: "currency",
  currency: "COP",
  maximumFractionDigits: 0,
});

const enteroFormatter = new Intl.NumberFormat("es-CO", {
  maximumFractionDigits: 0,
});

const fechaHoraFormatter = new Intl.DateTimeFormat("es-CO", {
  dateStyle: "medium",
  timeStyle: "short",
  timeZone: "America/Bogota",
});

const fechaFormatter = new Intl.DateTimeFormat("es-CO", {
  dateStyle: "medium",
  timeZone: "America/Bogota",
});

const fechaLargaFormatter = new Intl.DateTimeFormat("es-CO", {
  weekday: "long",
  day: "numeric",
  month: "long",
  timeZone: "America/Bogota",
});

const horaFormatter = new Intl.DateTimeFormat("es-CO", {
  timeStyle: "short",
  timeZone: "America/Bogota",
});

export function formatCop(valor: number | null | undefined): string {
  if (valor === null || valor === undefined || Number.isNaN(valor)) {
    return "Por cotizar";
  }
  return copFormatter.format(valor);
}

export function formatRangoM2(
  min: number | null | undefined,
  max: number | null | undefined,
): string {
  const minValido = min !== null && min !== undefined && !Number.isNaN(min);
  const maxValido = max !== null && max !== undefined && !Number.isNaN(max);
  if (!minValido && !maxValido) return "Por cotizar";
  if (minValido && maxValido) {
    if (min === max) return `${copFormatter.format(min)} / m²`;
    return `${copFormatter.format(min)} – ${copFormatter.format(max)} / m²`;
  }
  if (minValido) return `Desde ${copFormatter.format(min)} / m²`;
  return `Hasta ${copFormatter.format(max as number)} / m²`;
}

export function formatAreaM2(area: number | null | undefined): string {
  if (area === null || area === undefined || Number.isNaN(area)) {
    return "Sin área";
  }
  return `${enteroFormatter.format(area)} m²`;
}

export function formatFechaHora(iso: string | null | undefined): string {
  if (!iso) return "Sin programar";
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "Sin programar";
  return fechaHoraFormatter.format(date);
}

export function formatFecha(iso: string | null | undefined): string {
  if (!iso) return "Sin fecha";
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "Sin fecha";
  return fechaFormatter.format(date);
}

export function formatHora(iso: string | null | undefined): string {
  if (!iso) return "--:--";
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "--:--";
  return horaFormatter.format(date);
}

/** Fecha con día de la semana, por ejemplo "viernes, 20 de noviembre". */
export function formatFechaLarga(iso: string | null | undefined): string {
  if (!iso) return "Sin fecha";
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "Sin fecha";
  return fechaLargaFormatter.format(date);
}

export function normalizarTelefono(tel: string): string {
  return tel.replace(/\D/g, "");
}

export function whatsappUrl(tel: string): string {
  const digits = normalizarTelefono(tel);
  if (!digits) return "#";
  if (digits.startsWith("57") && digits.length >= 12) {
    return `https://wa.me/${digits}`;
  }
  return `https://wa.me/57${digits}`;
}

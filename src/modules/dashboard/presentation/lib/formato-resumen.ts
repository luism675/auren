import type { EstadoOrden } from "@/modules/workorders/contracts";

const ENTERO_FORMATTER = new Intl.NumberFormat("es-CO", {
  maximumFractionDigits: 0,
});

export function formatEntero(valor: number): string {
  return ENTERO_FORMATTER.format(valor);
}

export function capitalizarOracion(texto: string): string {
  if (!texto) return texto;
  return texto.charAt(0).toUpperCase() + texto.slice(1);
}

export function pluralizar(cantidad: number, singular: string, plural: string): string {
  return `${formatEntero(cantidad)} ${cantidad === 1 ? singular : plural}`;
}

export function calcularPorcentaje(parte: number, total: number): number {
  if (total <= 0) return 0;
  return Math.min(100, Math.max(0, Math.round((parte / total) * 100)));
}

export function esOrdenActiva(estado: EstadoOrden): boolean {
  return (
    estado === "POR_CONFIRMAR" ||
    estado === "CONFIRMADA" ||
    estado === "EN_EJECUCION" ||
    estado === "REPROGRAMADA"
  );
}

export function requiereTecnico(estado: EstadoOrden): boolean {
  return estado === "POR_CONFIRMAR" || estado === "CONFIRMADA" || estado === "REPROGRAMADA";
}

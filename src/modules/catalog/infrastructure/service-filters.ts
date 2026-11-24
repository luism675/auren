import type { ServicioSnapshot } from "../domain/service";
import type { CriteriosBusquedaServicios } from "../domain/service-repository";

/** Filtro y orden compartidos por los repositorios de catálogo. */
export function filtrarServicios(
  items: ServicioSnapshot[],
  filtros: CriteriosBusquedaServicios = {},
): ServicioSnapshot[] {
  const q = filtros.q?.trim().toLowerCase() ?? "";

  return items
    .filter((servicio) => {
      if (filtros.estado === "ACTIVOS" && !servicio.activo) return false;
      if (filtros.estado === "INACTIVOS" && servicio.activo) return false;
      if (filtros.soloCertificado && !servicio.requiereCertificado) return false;
      if (!q) return true;

      return (
        servicio.nombre.toLowerCase().includes(q) ||
        (servicio.descripcion ?? "").toLowerCase().includes(q)
      );
    })
    .sort((a, b) => {
      if (a.activo !== b.activo) return a.activo ? -1 : 1;
      return a.nombre.localeCompare(b.nombre, "es");
    });
}

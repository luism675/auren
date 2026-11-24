import type { CriteriosBusquedaUsuarios } from "../domain/user-repository";
import type { UsuarioSnapshot } from "../domain/user";

/** Filtro y orden compartidos por los repositorios en memoria y el de demo. */
export function filtrarYOrdenarUsuarios(
  items: UsuarioSnapshot[],
  filtros: CriteriosBusquedaUsuarios = {},
): UsuarioSnapshot[] {
  const q = filtros.q?.trim().toLowerCase() ?? "";
  const qDigitos = q.replace(/\D/g, "");

  return items
    .filter((usuario) => {
      if (filtros.rol && filtros.rol !== "TODOS" && usuario.rol !== filtros.rol) return false;
      if (filtros.estado === "ACTIVOS" && !usuario.activo) return false;
      if (filtros.estado === "INACTIVOS" && usuario.activo) return false;
      if (!q) return true;

      const nombreCompleto = `${usuario.nombre} ${usuario.apellido}`.toLowerCase();
      const coincideTexto =
        nombreCompleto.includes(q) || usuario.email.toLowerCase().includes(q);
      const coincideTelefono =
        qDigitos.length > 0 && (usuario.telefono ?? "").includes(qDigitos);

      return coincideTexto || coincideTelefono;
    })
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

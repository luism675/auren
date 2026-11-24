import type { ClientePorVencerSnapshot } from "../domain/expiring-client";
import type { CriteriosBusquedaPorVencer } from "../domain/expiring-client-repository";
import type { ValoracionSnapshot } from "../domain/rating";
import type { CriteriosBusquedaValoraciones } from "../domain/rating-repository";
import type { ReferidoSnapshot } from "../domain/referral";
import type { CriteriosBusquedaReferidos } from "../domain/referral-repository";

export function filterExpiringClients(
  items: ClientePorVencerSnapshot[],
  filtros: CriteriosBusquedaPorVencer = {},
): ClientePorVencerSnapshot[] {
  const q = filtros.q?.trim().toLowerCase() ?? "";

  return items
    .filter((item) => {
      if (filtros.ventana === "VENCIDOS" && item.diasRestantes >= 0) return false;
      if (filtros.ventana === "7_DIAS" && (item.diasRestantes < 0 || item.diasRestantes > 7)) {
        return false;
      }
      if (filtros.ventana === "30_DIAS" && (item.diasRestantes < 0 || item.diasRestantes > 30)) {
        return false;
      }
      if (!q) return true;
      return (
        item.clienteNombre.toLowerCase().includes(q) ||
        item.clienteTelefono.includes(q.replace(/\D/g, "") || q) ||
        item.municipio.toLowerCase().includes(q) ||
        item.servicioNombre.toLowerCase().includes(q) ||
        `#${item.ordenNumero}`.includes(q)
      );
    })
    .sort((a, b) => a.diasRestantes - b.diasRestantes);
}

export function filterRatings(
  items: ValoracionSnapshot[],
  filtros: CriteriosBusquedaValoraciones = {},
): ValoracionSnapshot[] {
  const q = filtros.q?.trim().toLowerCase() ?? "";

  return items
    .filter((v) => {
      if (filtros.filtro === "SIN_ATENDER" && v.atendidaEn !== null) return false;
      if (filtros.filtro === "ATENDIDAS" && v.atendidaEn === null) return false;
      if (
        filtros.filtro === "INCONFORMES" &&
        v.conforme &&
        (v.puntaje === null || v.puntaje > 3)
      ) {
        return false;
      }
      if (!q) return true;
      return (
        v.clienteNombre.toLowerCase().includes(q) ||
        v.servicioNombre.toLowerCase().includes(q) ||
        (v.tecnicoNombre ?? "").toLowerCase().includes(q) ||
        (v.comentario ?? "").toLowerCase().includes(q) ||
        `#${v.ordenNumero}`.includes(q)
      );
    })
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export function filterReferrals(
  items: ReferidoSnapshot[],
  filtros: CriteriosBusquedaReferidos = {},
): ReferidoSnapshot[] {
  const q = filtros.q?.trim().toLowerCase() ?? "";

  return items
    .filter((r) => {
      if (filtros.estado && filtros.estado !== "TODOS" && r.estado !== filtros.estado) {
        return false;
      }
      if (!q) return true;
      return (
        r.nombre.toLowerCase().includes(q) ||
        r.referidorNombre.toLowerCase().includes(q) ||
        r.referidorCodigo.toLowerCase().includes(q) ||
        r.telefono.includes(q.replace(/\D/g, "") || q)
      );
    })
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

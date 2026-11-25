import type { Actor } from "@/shared/application/actor";
import type { Clock } from "@/shared/application/clock";
import { bogotaDayKey } from "@/shared/domain/bogota-date";
import { ForbiddenError } from "@/shared/domain/errors";
import type { FiltrosOrdenes, OrdenesListResponse } from "../contracts";
import type { OrdenRepository } from "../domain/work-order-repository";
import { hidratarOrden, type HidratacionOrdenDeps } from "./hydrate-order";

export class ListarOrdenes {
  constructor(
    private readonly repo: OrdenRepository,
    private readonly hidratacion: HidratacionOrdenDeps,
    private readonly clock: Clock,
  ) {}

  async ejecutar(filtros: FiltrosOrdenes, actor: Actor): Promise<OrdenesListResponse> {
    if (actor.rol !== "ADMIN" && actor.rol !== "ASESOR" && actor.rol !== "TECNICO") {
      throw new ForbiddenError("No tienes permisos para consultar órdenes");
    }

    const todas = await this.repo.listarTodas();
    const visibles =
      actor.rol === "TECNICO"
        ? todas.filter((orden) => orden.perteneceATecnico(actor.id))
        : todas;

    const hidratadas = await Promise.all(
      visibles.map((orden) => hidratarOrden(orden.toRecord(), this.hidratacion)),
    );

    const hoyKey = bogotaDayKey(this.clock.ahora());
    const resumen = {
      hoy: hidratadas.filter(
        (o) =>
          o.fechaProgramada !== null &&
          bogotaDayKey(new Date(o.fechaProgramada)) === hoyKey &&
          o.estado !== "CANCELADA",
      ).length,
      porConfirmar: hidratadas.filter((o) => o.estado === "POR_CONFIRMAR").length,
      confirmadas: hidratadas.filter((o) => o.estado === "CONFIRMADA").length,
      enEjecucion: hidratadas.filter((o) => o.estado === "EN_EJECUCION").length,
      valorCotizadoTotal: hidratadas
        .filter((o) => o.estado !== "CANCELADA")
        .reduce((acc, o) => acc + (o.totalFinal ?? o.valorCotizado ?? 0), 0),
    };

    const q = filtros.q?.trim().toLowerCase() ?? "";
    const filtradas = hidratadas.filter((orden) => {
      if (filtros.estado && filtros.estado !== "TODOS" && orden.estado !== filtros.estado) {
        return false;
      }
      if (filtros.tecnicoId) {
        if (filtros.tecnicoId === "SIN_ASIGNAR" && orden.tecnico !== null) return false;
        if (filtros.tecnicoId !== "SIN_ASIGNAR" && orden.tecnico?.id !== filtros.tecnicoId) {
          return false;
        }
      }
      if (filtros.soloHoy) {
        if (!orden.fechaProgramada) return false;
        if (bogotaDayKey(new Date(orden.fechaProgramada)) !== hoyKey) return false;
      }
      if (!q) return true;

      return (
        `#${orden.numero}`.includes(q) ||
        String(orden.numero).includes(q) ||
        orden.cliente.nombre.toLowerCase().includes(q) ||
        orden.sede.direccion.toLowerCase().includes(q) ||
        orden.sede.municipio.toLowerCase().includes(q) ||
        orden.servicio.nombre.toLowerCase().includes(q)
      );
    });

    const ordenadas = [...filtradas].sort((a, b) => b.numero - a.numero);

    return {
      items: ordenadas,
      total: ordenadas.length,
      resumen,
    };
  }
}

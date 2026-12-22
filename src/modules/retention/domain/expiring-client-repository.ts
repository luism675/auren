import type { ClientePorVencer } from "./expiring-client";
import type { PaginaDe, PaginaSolicitada } from "./page";

export interface CriteriosBusquedaPorVencer {
  q?: string;
  ventana?: "TODOS" | "VENCIDOS" | "7_DIAS" | "30_DIAS";
}

/** Puerto de lectura para clientes con refuerzo próximo a vencer o vencido. */
export interface ClientePorVencerRepository {
  listar(
    filtros: CriteriosBusquedaPorVencer,
    pagina: PaginaSolicitada,
  ): Promise<PaginaDe<ClientePorVencer>>;
}

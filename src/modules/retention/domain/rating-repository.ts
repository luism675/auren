import type { Valoracion } from "./rating";
import type { PaginaDe, PaginaSolicitada } from "./page";

export interface CriteriosBusquedaValoraciones {
  q?: string;
  filtro?: "TODAS" | "SIN_ATENDER" | "INCONFORMES" | "ATENDIDAS";
}

/** Puerto de persistencia para valoraciones posservicio. */
export interface ValoracionRepository {
  guardar(valoracion: Valoracion): Promise<void>;
  buscarPorId(id: string): Promise<Valoracion | null>;
  buscarPorOrdenId(ordenId: string): Promise<Valoracion | null>;
  listar(
    filtros: CriteriosBusquedaValoraciones,
    pagina: PaginaSolicitada,
  ): Promise<PaginaDe<Valoracion>>;
}

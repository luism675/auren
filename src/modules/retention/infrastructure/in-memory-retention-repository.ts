import { ClientePorVencer, type ClientePorVencerSnapshot } from "../domain/expiring-client";
import type {
  ClientePorVencerRepository,
  CriteriosBusquedaPorVencer,
} from "../domain/expiring-client-repository";
import type { PaginaDe, PaginaSolicitada } from "../domain/page";
import { Valoracion, type ValoracionSnapshot } from "../domain/rating";
import type {
  CriteriosBusquedaValoraciones,
  ValoracionRepository,
} from "../domain/rating-repository";
import { Referido, type ReferidoSnapshot } from "../domain/referral";
import type { CriteriosBusquedaReferidos, ReferidoRepository } from "../domain/referral-repository";
import {
  promedioPuntajes,
  type RetencionResumen,
  type RetencionResumenRepository,
} from "../domain/retention-summary";
import { filterExpiringClients, filterRatings, filterReferrals } from "./retention-filters";

function recortar<T>(items: T[], { pagina, porPagina }: PaginaSolicitada): PaginaDe<T> {
  const inicio = (pagina - 1) * porPagina;
  return { items: items.slice(inicio, inicio + porPagina), total: items.length };
}

/** Solo para tests. Cumple el mismo contrato que el repositorio de Prisma. */
export class InMemoryClientePorVencerRepository implements ClientePorVencerRepository {
  private readonly items = new Map<string, ClientePorVencerSnapshot>();

  constructor(iniciales: ClientePorVencer[] = []) {
    for (const item of iniciales) {
      this.items.set(item.id, item.toDto());
    }
  }

  async listar(
    filtros: CriteriosBusquedaPorVencer,
    pagina: PaginaSolicitada,
  ): Promise<PaginaDe<ClientePorVencer>> {
    const filtrados = filterExpiringClients(
      [...this.items.values()].map((item) => ({ ...item })),
      filtros,
    );
    return recortar(
      filtrados.map((item) => ClientePorVencer.restaurar(item)),
      pagina,
    );
  }

  todos(): ClientePorVencer[] {
    return [...this.items.values()].map((item) => ClientePorVencer.restaurar(item));
  }
}

/** Solo para tests. Cumple el mismo contrato que el repositorio de Prisma. */
export class InMemoryValoracionRepository implements ValoracionRepository {
  private readonly items = new Map<string, ValoracionSnapshot>();

  constructor(iniciales: Valoracion[] = []) {
    for (const item of iniciales) {
      this.items.set(item.id, item.toDto());
    }
  }

  async guardar(valoracion: Valoracion): Promise<void> {
    this.items.set(valoracion.id, valoracion.toDto());
  }

  async buscarPorId(id: string): Promise<Valoracion | null> {
    const match = this.items.get(id);
    return match ? Valoracion.restaurar(match) : null;
  }

  async buscarPorOrdenId(ordenId: string): Promise<Valoracion | null> {
    const match = [...this.items.values()].find((item) => item.ordenId === ordenId);
    return match ? Valoracion.restaurar(match) : null;
  }

  async listar(
    filtros: CriteriosBusquedaValoraciones,
    pagina: PaginaSolicitada,
  ): Promise<PaginaDe<Valoracion>> {
    const filtrados = filterRatings(
      [...this.items.values()].map((item) => ({ ...item })),
      filtros,
    );
    return recortar(
      filtrados.map((item) => Valoracion.restaurar(item)),
      pagina,
    );
  }

  todos(): Valoracion[] {
    return [...this.items.values()].map((item) => Valoracion.restaurar(item));
  }
}

/** Solo para tests. Cumple el mismo contrato que el repositorio de Prisma. */
export class InMemoryReferidoRepository implements ReferidoRepository {
  private readonly items = new Map<string, ReferidoSnapshot>();

  constructor(iniciales: Referido[] = []) {
    for (const item of iniciales) {
      this.items.set(item.id, item.toDto());
    }
  }

  async guardar(referido: Referido): Promise<void> {
    this.items.set(referido.id, referido.toDto());
  }

  async buscarPorId(id: string): Promise<Referido | null> {
    const match = this.items.get(id);
    return match ? Referido.restaurar(match) : null;
  }

  async listar(
    filtros: CriteriosBusquedaReferidos,
    pagina: PaginaSolicitada,
  ): Promise<PaginaDe<Referido>> {
    const filtrados = filterReferrals(
      [...this.items.values()].map((item) => ({ ...item })),
      filtros,
    );
    return recortar(
      filtrados.map((item) => Referido.restaurar(item)),
      pagina,
    );
  }

  todos(): Referido[] {
    return [...this.items.values()].map((item) => Referido.restaurar(item));
  }
}

/** Solo para tests. Cumple el mismo contrato que el repositorio de Prisma. */
export class InMemoryRetencionResumenRepository implements RetencionResumenRepository {
  constructor(
    private readonly porVencer = new InMemoryClientePorVencerRepository(),
    private readonly valoraciones = new InMemoryValoracionRepository(),
    private readonly referidos = new InMemoryReferidoRepository(),
  ) {}

  async obtener(): Promise<RetencionResumen> {
    const porVencer = this.porVencer.todos();
    const valoraciones = this.valoraciones.todos();
    const referidos = this.referidos.todos();
    const puntajes = valoraciones.flatMap((v) => (v.puntaje === null ? [] : [v.puntaje]));

    return {
      porVencerTotal: porVencer.length,
      vencidosCount: porVencer.filter((c) => c.estaVencido()).length,
      inconformesSinAtender: valoraciones.filter((v) => !v.estaAtendida() && v.esInconforme())
        .length,
      puntajePromedio: promedioPuntajes(
        puntajes.reduce((suma, puntaje) => suma + puntaje, 0),
        puntajes.length,
      ),
      referidosActivos: referidos.filter((r) => r.esActivo()).length,
      referidosConvertidos: referidos.filter((r) => r.esConvertido()).length,
    };
  }
}

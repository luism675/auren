import { ClientePorVencer, type ClientePorVencerSnapshot } from "../domain/expiring-client";
import type {
  ClientePorVencerRepository,
  CriteriosBusquedaPorVencer,
} from "../domain/expiring-client-repository";
import { Valoracion, type ValoracionSnapshot } from "../domain/rating";
import type { CriteriosBusquedaValoraciones, ValoracionRepository } from "../domain/rating-repository";
import { Referido, type ReferidoSnapshot } from "../domain/referral";
import type { CriteriosBusquedaReferidos, ReferidoRepository } from "../domain/referral-repository";
import { filterExpiringClients, filterRatings, filterReferrals } from "./retention-filters";

/** Solo para tests. Cumple el mismo contrato que el repositorio de Prisma. */
export class InMemoryClientePorVencerRepository implements ClientePorVencerRepository {
  private readonly items = new Map<string, ClientePorVencerSnapshot>();

  constructor(iniciales: ClientePorVencer[] = []) {
    for (const item of iniciales) {
      this.items.set(item.id, item.toDto());
    }
  }

  async listar(filtros: CriteriosBusquedaPorVencer = {}): Promise<ClientePorVencer[]> {
    const filtrados = filterExpiringClients(
      [...this.items.values()].map((item) => ({ ...item })),
      filtros,
    );
    return filtrados.map((item) => ClientePorVencer.restaurar(item));
  }

  async listarTodos(): Promise<ClientePorVencer[]> {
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

  async listar(filtros: CriteriosBusquedaValoraciones = {}): Promise<Valoracion[]> {
    const filtrados = filterRatings(
      [...this.items.values()].map((item) => ({ ...item })),
      filtros,
    );
    return filtrados.map((item) => Valoracion.restaurar(item));
  }

  async listarTodas(): Promise<Valoracion[]> {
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

  async listar(filtros: CriteriosBusquedaReferidos = {}): Promise<Referido[]> {
    const filtrados = filterReferrals(
      [...this.items.values()].map((item) => ({ ...item })),
      filtros,
    );
    return filtrados.map((item) => Referido.restaurar(item));
  }

  async listarTodos(): Promise<Referido[]> {
    return [...this.items.values()].map((item) => Referido.restaurar(item));
  }
}

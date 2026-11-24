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
import { buildSeedExpiringClients, buildSeedRatings, buildSeedReferrals } from "./retention-seed";

interface RetentionGlobalStore {
  expiringClients: Map<string, ClientePorVencerSnapshot>;
  ratings: Map<string, ValoracionSnapshot>;
  referrals: Map<string, ReferidoSnapshot>;
}

const globalStore = globalThis as unknown as {
  __aurenRetentionStore?: RetentionGlobalStore;
};

function getStore(): RetentionGlobalStore {
  if (!globalStore.__aurenRetentionStore) {
    globalStore.__aurenRetentionStore = {
      expiringClients: new Map(
        buildSeedExpiringClients().map((item) => [item.id, { ...item }] as const),
      ),
      ratings: new Map(buildSeedRatings().map((item) => [item.id, { ...item }] as const)),
      referrals: new Map(buildSeedReferrals().map((item) => [item.id, { ...item }] as const)),
    };
  }
  return globalStore.__aurenRetentionStore;
}

/** Adaptador de demostración para clientes próximos a vencer. */
export class MockClientePorVencerRepository implements ClientePorVencerRepository {
  async listar(filtros: CriteriosBusquedaPorVencer = {}): Promise<ClientePorVencer[]> {
    const filtrados = filterExpiringClients(
      [...getStore().expiringClients.values()].map((item) => ({ ...item })),
      filtros,
    );
    return filtrados.map((item) => ClientePorVencer.restaurar(item));
  }

  async listarTodos(): Promise<ClientePorVencer[]> {
    return [...getStore().expiringClients.values()].map((item) =>
      ClientePorVencer.restaurar(item),
    );
  }
}

/** Adaptador de demostración para valoraciones posservicio. */
export class MockValoracionRepository implements ValoracionRepository {
  async guardar(valoracion: Valoracion): Promise<void> {
    getStore().ratings.set(valoracion.id, valoracion.toDto());
  }

  async buscarPorId(id: string): Promise<Valoracion | null> {
    const match = getStore().ratings.get(id);
    return match ? Valoracion.restaurar(match) : null;
  }

  async listar(filtros: CriteriosBusquedaValoraciones = {}): Promise<Valoracion[]> {
    const filtrados = filterRatings(
      [...getStore().ratings.values()].map((item) => ({ ...item })),
      filtros,
    );
    return filtrados.map((item) => Valoracion.restaurar(item));
  }

  async listarTodas(): Promise<Valoracion[]> {
    return [...getStore().ratings.values()].map((item) => Valoracion.restaurar(item));
  }
}

/** Adaptador de demostración para referidos. */
export class MockReferidoRepository implements ReferidoRepository {
  async guardar(referido: Referido): Promise<void> {
    getStore().referrals.set(referido.id, referido.toDto());
  }

  async buscarPorId(id: string): Promise<Referido | null> {
    const match = getStore().referrals.get(id);
    return match ? Referido.restaurar(match) : null;
  }

  async listar(filtros: CriteriosBusquedaReferidos = {}): Promise<Referido[]> {
    const filtrados = filterReferrals(
      [...getStore().referrals.values()].map((item) => ({ ...item })),
      filtros,
    );
    return filtrados.map((item) => Referido.restaurar(item));
  }

  async listarTodos(): Promise<Referido[]> {
    return [...getStore().referrals.values()].map((item) => Referido.restaurar(item));
  }
}

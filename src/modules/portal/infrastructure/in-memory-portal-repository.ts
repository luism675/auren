import { Portal, type PortalSnapshot } from "../domain/portal";
import type { PortalRepository } from "../domain/portal-repository";
import type {
  PortalTokenRecord,
  PortalTokenRepository,
} from "../domain/portal-token-repository";

/** Solo para tests. Cumple el mismo contrato que el repositorio de Prisma. */
export class InMemoryPortalRepository implements PortalRepository {
  private readonly items = new Map<string, PortalSnapshot>();

  constructor(initialPortals: PortalSnapshot[] = []) {
    for (const item of initialPortals) {
      this.items.set(item.token, Portal.restaurar(item).toDto());
    }
  }

  async buscarPorToken(token: string): Promise<Portal | null> {
    const match = this.items.get(token.trim());
    return match ? Portal.restaurar(match) : null;
  }
}

interface StoredToken {
  record: PortalTokenRecord;
  tokenHash: string;
  creadoPorId: string | null;
}

/** Solo para tests. Almacena enlaces del portal en memoria. */
export class InMemoryPortalTokenRepository implements PortalTokenRepository {
  private readonly items = new Map<string, StoredToken>();

  constructor(initial: PortalTokenRecord[] = []) {
    for (const item of initial) {
      this.items.set(item.id, {
        record: { ...item },
        tokenHash: `hash-${item.id}`,
        creadoPorId: null,
      });
    }
  }

  async crear(input: {
    id: string;
    clienteId: string;
    tokenHash: string;
    expiraEn: Date;
    creadoPorId: string | null;
  }): Promise<PortalTokenRecord> {
    const record: PortalTokenRecord = {
      id: input.id,
      clienteId: input.clienteId,
      expiraEn: input.expiraEn.toISOString(),
      revocadoEn: null,
      ultimoUsoEn: null,
      createdAt: new Date().toISOString(),
    };
    this.items.set(input.id, {
      record,
      tokenHash: input.tokenHash,
      creadoPorId: input.creadoPorId,
    });
    return { ...record };
  }

  async listarPorCliente(clienteId: string): Promise<PortalTokenRecord[]> {
    return [...this.items.values()]
      .filter((entry) => entry.record.clienteId === clienteId)
      .sort(
        (a, b) =>
          new Date(b.record.createdAt).getTime() -
          new Date(a.record.createdAt).getTime(),
      )
      .map((entry) => ({ ...entry.record }));
  }

  async buscarPorId(id: string): Promise<PortalTokenRecord | null> {
    const entry = this.items.get(id);
    return entry ? { ...entry.record } : null;
  }

  async revocar(id: string, revocadoEn: Date): Promise<void> {
    const entry = this.items.get(id);
    if (!entry) return;
    entry.record = {
      ...entry.record,
      revocadoEn: revocadoEn.toISOString(),
    };
  }

  obtenerHash(id: string): string | null {
    return this.items.get(id)?.tokenHash ?? null;
  }
}

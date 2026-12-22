import type { LimiteSolicitudes, RequestRateLimiter } from "../domain/request-rate-limiter";

const MAX_ENTRADAS = 10_000;
const INTERVALO_PURGA_MS = 60 * 1000;

interface Contador {
  usadas: number;
  venceEn: number;
}

export interface AlmacenSolicitudes {
  contadores: Map<string, Contador>;
  proximaPurga: number;
}

export function crearAlmacenSolicitudes(): AlmacenSolicitudes {
  return { contadores: new Map(), proximaPurga: 0 };
}

const globalForRateLimiter = globalThis as typeof globalThis & {
  __aurenPortalRateLimiter?: AlmacenSolicitudes;
};

function obtenerAlmacenGlobal(): AlmacenSolicitudes {
  globalForRateLimiter.__aurenPortalRateLimiter ??= crearAlmacenSolicitudes();
  return globalForRateLimiter.__aurenPortalRateLimiter;
}

/** Limitador en memoria de ventana fija, con purga de vencidos y tope de entradas. */
export class InMemoryRequestRateLimiter implements RequestRateLimiter {
  constructor(
    private readonly almacen = obtenerAlmacenGlobal(),
    private readonly maxEntradas = MAX_ENTRADAS,
  ) {}

  async consumir(
    clave: string,
    limite: LimiteSolicitudes,
    ahora: Date,
  ): Promise<{ permitido: boolean; reintentarEnSegundos: number }> {
    const ahoraMs = ahora.getTime();
    const { contadores } = this.almacen;
    this.purgarVencidos(ahoraMs);

    const actual = contadores.get(clave);
    if (actual && actual.venceEn > ahoraMs) {
      if (actual.usadas >= limite.maximo) {
        return {
          permitido: false,
          reintentarEnSegundos: Math.ceil((actual.venceEn - ahoraMs) / 1000),
        };
      }
      actual.usadas += 1;
      return { permitido: true, reintentarEnSegundos: 0 };
    }

    contadores.delete(clave);
    this.liberarEspacio();
    contadores.set(clave, { usadas: 1, venceEn: ahoraMs + limite.ventanaMs });
    return { permitido: true, reintentarEnSegundos: 0 };
  }

  private purgarVencidos(ahoraMs: number): void {
    if (ahoraMs < this.almacen.proximaPurga) return;
    this.almacen.proximaPurga = ahoraMs + INTERVALO_PURGA_MS;
    for (const [clave, contador] of this.almacen.contadores) {
      if (contador.venceEn <= ahoraMs) this.almacen.contadores.delete(clave);
    }
  }

  /** Con el almacén lleno descarta la entrada más antigua (Map conserva el orden de inserción). */
  private liberarEspacio(): void {
    const { contadores } = this.almacen;
    if (contadores.size < this.maxEntradas) return;
    const masAntigua = contadores.keys().next().value;
    if (masAntigua !== undefined) contadores.delete(masAntigua);
  }
}

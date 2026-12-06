import type { LoginRateLimiter } from "../domain/login-rate-limiter";

const VENTANA_MS = 15 * 60 * 1000;
const MAX_FALLOS = 5;

const globalForRateLimiter = globalThis as typeof globalThis & {
  __aurenLoginRateLimiter?: Map<string, number[]>;
};

function obtenerStoreGlobal(): Map<string, number[]> {
  if (!globalForRateLimiter.__aurenLoginRateLimiter) {
    globalForRateLimiter.__aurenLoginRateLimiter = new Map<string, number[]>();
  }
  return globalForRateLimiter.__aurenLoginRateLimiter;
}

/** Limitador en memoria con ventana deslizante de 15 minutos y máximo 5 intentos fallidos. */
export class InMemoryLoginRateLimiter implements LoginRateLimiter {
  constructor(private readonly intentos = obtenerStoreGlobal()) {}

  async verificar(
    clave: string,
    ahora: Date,
  ): Promise<{ permitido: boolean; reintentarEnSegundos: number }> {
    const ahoraMs = ahora.getTime();
    const vigentes = this.podar(clave, ahoraMs);

    if (vigentes.length < MAX_FALLOS) {
      return { permitido: true, reintentarEnSegundos: 0 };
    }

    const masAntiguo = Math.min(...vigentes);
    const restanteMs = Math.max(0, masAntiguo + VENTANA_MS - ahoraMs);
    const reintentarEnSegundos = Math.max(1, Math.ceil(restanteMs / 1000));
    return { permitido: false, reintentarEnSegundos };
  }

  async registrarFallo(clave: string, ahora: Date): Promise<void> {
    const ahoraMs = ahora.getTime();
    const vigentes = this.podar(clave, ahoraMs);
    vigentes.push(ahoraMs);
    this.intentos.set(clave, vigentes);
  }

  async limpiar(clave: string): Promise<void> {
    this.intentos.delete(clave);
  }

  private podar(clave: string, ahoraMs: number): number[] {
    const actuales = this.intentos.get(clave);
    if (!actuales || actuales.length === 0) return [];

    const vigentes = actuales.filter((ts) => ahoraMs - ts < VENTANA_MS);
    if (vigentes.length === 0) {
      this.intentos.delete(clave);
      return [];
    }

    if (vigentes.length !== actuales.length) {
      this.intentos.set(clave, vigentes);
    }
    return vigentes;
  }
}

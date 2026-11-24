import { hash, verify } from "@node-rs/argon2";
import type { PasswordHasher } from "@/shared/application/password-hasher";

/** Parámetros recomendados por OWASP para argon2id (19 MiB, 2 pasadas, 1 hilo). */
const OPCIONES_ARGON2 = {
  memoryCost: 19456,
  timeCost: 2,
  parallelism: 1,
} as const;

export class Argon2PasswordHasher implements PasswordHasher {
  hashear(plano: string): Promise<string> {
    return hash(plano, OPCIONES_ARGON2);
  }

  async verificar(hashGuardado: string, plano: string): Promise<boolean> {
    try {
      return await verify(hashGuardado, plano);
    } catch {
      // Un hash corrupto o de otro algoritmo es una credencial inválida, no un 500.
      return false;
    }
  }
}

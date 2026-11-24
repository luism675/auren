import type { PasswordHasher } from "@/shared/application/password-hasher";

/**
 * Solo para tests: reversible y sin costo.
 * Nunca debe usarse fuera de la suite.
 */
export class InMemoryPasswordHasher implements PasswordHasher {
  async hashear(plano: string): Promise<string> {
    return `hash:${plano}`;
  }

  async verificar(hashGuardado: string, plano: string): Promise<boolean> {
    return hashGuardado === `hash:${plano}`;
  }
}

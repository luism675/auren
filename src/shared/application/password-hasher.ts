/**
 * Puerto de hashing de contraseñas.
 * El dominio no sabe si detrás hay argon2, bcrypt o un fake de tests.
 */
export interface PasswordHasher {
  hashear(plano: string): Promise<string>;
  verificar(hashGuardado: string, plano: string): Promise<boolean>;
}

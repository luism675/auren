// Mantener sincronizado con el enum Rol de prisma/schema.prisma (hay un test que lo verifica).
export const ROLES = ["ADMIN", "ASESOR", "TECNICO"] as const;
export type Rol = (typeof ROLES)[number];

/** Quién ejecuta el caso de uso. Lo arma el handler a partir de la sesión. */
export interface Actor {
  id: string;
  rol: Rol;
}

import type { Clock } from "@/shared/application/clock";
import type { IdGenerator } from "@/shared/application/id-generator";
import type { TokenHasher } from "@/shared/application/token-hasher";
import { DURACION_SESION_MS, Sesion } from "../domain/session";
import type { SesionRepository } from "../domain/session-repository";
import type { TokenGenerator } from "../domain/token-generator";

export interface SesionAbierta {
  token: string;
  expiraEn: Date;
}

/** Abre una sesión nueva: el token en claro vuelve al llamador, su hash queda guardado. */
export async function abrirSesion(deps: {
  sesiones: SesionRepository;
  ids: IdGenerator;
  tokens: TokenGenerator;
  tokenHasher: TokenHasher;
  clock: Clock;
  usuarioId: string;
}): Promise<SesionAbierta> {
  const token = deps.tokens.generar();
  const expiraEn = new Date(deps.clock.ahora().getTime() + DURACION_SESION_MS);

  await deps.sesiones.guardar(
    Sesion.crear({
      id: deps.ids.nuevo(),
      usuarioId: deps.usuarioId,
      tokenHash: deps.tokenHasher.hashear(token),
      expiraEn,
    }),
  );

  return { token, expiraEn };
}

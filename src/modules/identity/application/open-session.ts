import type { Clock } from "@/shared/application/clock";
import type { IdGenerator } from "@/shared/application/id-generator";
import type { TokenHasher } from "@/shared/application/token-hasher";
import {
  DURACION_SESION_MOVIL_MS,
  DURACION_SESION_MS,
  PREFIJO_DISPOSITIVO_MOVIL,
  Sesion,
} from "../domain/session";
import type { SesionRepository } from "../domain/session-repository";
import type { TokenGenerator } from "../domain/token-generator";

export interface SesionAbierta {
  token: string;
  expiraEn: Date;
}

export interface MetadataSesion {
  ip?: string | null;
  dispositivo?: string | null;
  esMovil?: boolean;
}

/** Abre una sesión nueva: el token en claro vuelve al llamador, su hash queda guardado. */
export async function abrirSesion(deps: {
  sesiones: SesionRepository;
  ids: IdGenerator;
  tokens: TokenGenerator;
  tokenHasher: TokenHasher;
  clock: Clock;
  usuarioId: string;
  meta?: MetadataSesion;
}): Promise<SesionAbierta> {
  const ahora = deps.clock.ahora();
  const token = deps.tokens.generar();
  const esMovil = Boolean(deps.meta?.esMovil);
  const duracionMs = esMovil ? DURACION_SESION_MOVIL_MS : DURACION_SESION_MS;
  const expiraEn = new Date(ahora.getTime() + duracionMs);
  const dispositivoBruto = deps.meta?.dispositivo?.trim() || null;
  const dispositivo = esMovil
    ? dispositivoBruto?.startsWith(PREFIJO_DISPOSITIVO_MOVIL)
      ? dispositivoBruto
      : PREFIJO_DISPOSITIVO_MOVIL
    : (deps.meta?.dispositivo ?? null);

  await deps.sesiones.guardar(
    Sesion.crear({
      id: deps.ids.nuevo(),
      usuarioId: deps.usuarioId,
      tokenHash: deps.tokenHasher.hashear(token),
      expiraEn,
      ultimaActividadEn: ahora,
      ultimaRuta: null,
      ip: deps.meta?.ip ?? null,
      dispositivo,
    }),
  );

  return { token, expiraEn };
}

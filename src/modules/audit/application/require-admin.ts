import type { Actor } from "@/shared/application/actor";
import { ForbiddenError } from "@/shared/domain/errors";

/** Solo el administrador puede consultar la auditoría. */
export function exigirAdmin(actor: Actor): void {
  if (actor.rol !== "ADMIN") {
    throw new ForbiddenError("Solo un administrador puede consultar la auditoría");
  }
}

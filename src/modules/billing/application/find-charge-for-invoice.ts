import type { Actor } from "@/shared/application/actor";
import { ForbiddenError, NotFoundError, ValidationError } from "@/shared/domain/errors";
import type { Cobro } from "../domain/charge";
import type { CobroRepository } from "../domain/charge-repository";

/** Busca el cobro y comprueba que el actor pueda adjuntarle facturas. */
export async function buscarCobroParaFactura(
  repo: CobroRepository,
  id: string,
  actor: Actor,
): Promise<Cobro> {
  if (actor.rol !== "ADMIN" && actor.rol !== "ASESOR") {
    throw new ForbiddenError("No tienes permisos para subir la factura");
  }

  const cobro = await repo.buscarPorIdentificador(id);
  if (!cobro) {
    throw new NotFoundError("No encontramos el cobro indicado");
  }

  if (cobro.estadoCaja === "COTIZADO") {
    throw new ValidationError("Aún no existe un cobro emitido para asignar factura");
  }
  return cobro;
}

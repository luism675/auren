import { z } from "zod";
import { POR_PAGINA_DEFECTO, POR_PAGINA_MAXIMO } from "@/shared/application/pagination";

/** Campos de paginación para combinar con el esquema de filtros de cada lista. */
export const paginacionSchema = z.object({
  pagina: z.coerce.number().int().min(1).max(100_000).default(1),
  porPagina: z.coerce.number().int().min(1).max(POR_PAGINA_MAXIMO).default(POR_PAGINA_DEFECTO),
});

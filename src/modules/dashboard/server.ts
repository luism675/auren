import { requireRole } from "@/modules/identity";
import { handle, json } from "@/shared/presentation/http";
import { makeDashboard } from "./composition";

export const dashboard = {
  GET: handle(async (req) => {
    const actor = await requireRole(req, ["ADMIN", "ASESOR"]);
    return json(await makeDashboard().obtenerResumen.ejecutar(actor));
  }),
};

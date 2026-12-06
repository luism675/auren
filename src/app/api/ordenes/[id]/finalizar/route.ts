import { registerBillingSubscribers } from "@/modules/billing";
import { ordenAcciones } from "@/modules/workorders/server";

export async function POST(req: Request, ctx: { params: Promise<Record<string, string>> }) {
  registerBillingSubscribers();
  return ordenAcciones.finalizar(req, ctx);
}

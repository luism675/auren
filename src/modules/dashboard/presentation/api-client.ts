import { apiFetch } from "@/shared/presentation/api-client";
import type { ResumenVista } from "../contracts";

export function fetchResumenDashboard(): Promise<ResumenVista> {
  return apiFetch<ResumenVista>("/api/dashboard");
}

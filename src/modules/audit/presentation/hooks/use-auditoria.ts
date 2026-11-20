"use client";

import { useQuery } from "@tanstack/react-query";
import type { FiltrosAuditoria } from "../../contracts";
import { fetchAuditoria } from "../api-client";

export function useAuditoria(filtros: FiltrosAuditoria = {}) {
  return useQuery({
    queryKey: ["auditoria", "list", filtros],
    queryFn: () => fetchAuditoria(filtros),
  });
}

"use client";

import { useQuery } from "@tanstack/react-query";
import { fetchResumenDashboard } from "../api-client";

export function useResumen() {
  return useQuery({
    queryKey: ["dashboard", "summary"],
    queryFn: fetchResumenDashboard,
  });
}

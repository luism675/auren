"use client";

import { Badge } from "@/shared/presentation/ui/badge";

export function EstadoServicioBadge({ activo }: { activo: boolean }) {
  return (
    <Badge variant={activo ? "success" : "neutral"} dot>
      {activo ? "Activo" : "Inactivo"}
    </Badge>
  );
}

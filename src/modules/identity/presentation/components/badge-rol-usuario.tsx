"use client";

import type { Rol } from "../../contracts";
import { Badge, type BadgeProps } from "@/shared/presentation/ui/badge";

const ROL_CONFIG: Record<
  Rol,
  { label: string; variant: NonNullable<BadgeProps["variant"]> }
> = {
  ADMIN: { label: "Admin", variant: "reprogrammed" },
  ASESOR: { label: "Asesor", variant: "info" },
  TECNICO: { label: "Operario", variant: "warning" },
};

export function BadgeRolUsuario({ rol }: { rol: Rol }) {
  const config = ROL_CONFIG[rol];
  return (
    <Badge variant={config.variant} dot className="shrink-0">
      {config.label}
    </Badge>
  );
}

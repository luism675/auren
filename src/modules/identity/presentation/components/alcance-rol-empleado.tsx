"use client";

import { Check } from "lucide-react";
import type { Rol } from "../../contracts";
import { INFO_ROL_EMPLEADO } from "../lib/formato-empleado";

export function AlcanceRolEmpleado({ rol }: { rol: Rol }) {
  const rolInfo = INFO_ROL_EMPLEADO[rol];
  const RolIcon = rolInfo.icon;

  return (
    <section aria-label="Alcance y permisos del rol" className="flex flex-col gap-3">
      <div className="flex items-start gap-2.5">
        <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-surface-subtle text-primary">
          <RolIcon className="size-4" aria-hidden="true" />
        </span>
        <div className="min-w-0">
          <h3 className="text-sm font-semibold text-foreground">{rolInfo.titulo}</h3>
          <p className="text-xs text-muted-foreground">{rolInfo.entorno}</p>
        </div>
      </div>

      <p className="max-w-[65ch] text-xs leading-relaxed text-muted-foreground">
        {rolInfo.descripcion}
      </p>

      <ul className="flex flex-col gap-2">
        {rolInfo.capacidades.map((item) => (
          <li key={item} className="flex items-start gap-2 text-xs text-foreground">
            <Check className="mt-0.5 size-3.5 shrink-0 text-primary" aria-hidden="true" />
            <span>{item}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}

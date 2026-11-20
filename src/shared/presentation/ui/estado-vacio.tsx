import * as React from "react";
import { cn } from "./utils";

export interface EstadoVacioProps {
  icon?: React.ReactNode;
  titulo: string;
  descripcion: string;
  accion?: React.ReactNode;
  className?: string;
}

export function EstadoVacio({ icon, titulo, descripcion, accion, className }: EstadoVacioProps) {
  return (
    <div
      className={cn(
        "flex flex-col items-center justify-center rounded-2xl border border-dashed border-border bg-card px-6 py-12 text-center",
        className,
      )}
    >
      {icon ? (
        <div className="mb-3 flex h-11 w-11 items-center justify-center rounded-full bg-surface-subtle text-muted-foreground">
          {icon}
        </div>
      ) : null}
      <h3 className="text-base font-semibold text-foreground">{titulo}</h3>
      <p className="mt-1 max-w-sm text-sm text-muted-foreground">{descripcion}</p>
      {accion ? <div className="mt-5">{accion}</div> : null}
    </div>
  );
}

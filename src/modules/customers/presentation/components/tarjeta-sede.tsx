"use client";

import { useFormContext, useWatch } from "react-hook-form";
import { Trash2 } from "lucide-react";
import type { ActualizarClienteInput } from "../../contracts";
import { Badge } from "@/shared/presentation/ui/badge";
import { Button } from "@/shared/presentation/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/shared/presentation/ui/card";
import { Label } from "@/shared/presentation/ui/label";
import { cn } from "@/shared/presentation/ui/utils";
import { CamposSede } from "./campos-sede";

interface TarjetaSedeProps {
  index: number;
  esNueva: boolean;
  editando: boolean;
  onQuitar: () => void;
}

/** Tarjeta de una sede dentro de la ficha: edita datos, estado activa y permite quitar sedes aún no guardadas. */
export function TarjetaSede({ index, esNueva, editando, onQuitar }: TarjetaSedeProps) {
  const { register, control } = useFormContext<ActualizarClienteInput>();
  const nombre = useWatch({ control, name: `sedes.${index}.nombre` });
  const activa = useWatch({ control, name: `sedes.${index}.activa` });
  const checkId = `sede-${index}-activa`;

  return (
    <Card className={cn("shadow-none", !activa && "opacity-70")}>
      <CardHeader className="flex-row flex-wrap items-center justify-between gap-2">
        <div className="flex min-w-0 items-center gap-2">
          <CardTitle className="truncate text-base">
            {nombre?.trim() || `Sede ${index + 1}`}
          </CardTitle>
          <Badge variant={activa ? "success" : "neutral"} dot>
            {activa ? "Activa" : "Inactiva"}
          </Badge>
          {esNueva ? <Badge variant="info">Nueva</Badge> : null}
        </div>
        {editando ? (
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2">
              <input
                id={checkId}
                type="checkbox"
                className="h-4 w-4 cursor-pointer rounded border-input accent-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                {...register(`sedes.${index}.activa`)}
              />
              <Label htmlFor={checkId} className="cursor-pointer text-sm font-normal">
                Sede activa
              </Label>
            </div>
            {esNueva ? (
              <Button type="button" variant="ghost" size="sm" onClick={onQuitar}>
                <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Quitar</span>
              </Button>
            ) : null}
          </div>
        ) : null}
      </CardHeader>
      <CardContent>
        <CamposSede prefijo={`sedes.${index}`} idBase={`sede-${index}`} />
      </CardContent>
    </Card>
  );
}

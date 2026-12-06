"use client";

import { ChevronDown, MapPin, Trash2 } from "lucide-react";
import { useFormContext, useWatch } from "react-hook-form";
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
  abierta?: boolean;
  onToggle?: () => void;
  onQuitar: () => void;
}

/** Tarjeta de una sede dentro de la ficha: colapsable en split view, con autoapertura ante errores. */
export function TarjetaSede({
  index,
  esNueva,
  editando,
  abierta = true,
  onToggle,
  onQuitar,
}: TarjetaSedeProps) {
  const {
    register,
    control,
    formState: { errors },
  } = useFormContext<ActualizarClienteInput>();
  const nombre = useWatch({ control, name: `sedes.${index}.nombre` });
  const direccion = useWatch({ control, name: `sedes.${index}.direccion` });
  const municipio = useWatch({ control, name: `sedes.${index}.municipio` });
  const activa = useWatch({ control, name: `sedes.${index}.activa` });
  const checkId = `sede-${index}-activa`;
  const sedeErrores = errors.sedes?.[index];
  const tieneError = Boolean(sedeErrores && Object.keys(sedeErrores).length > 0);
  const expandida = onToggle ? abierta || tieneError : true;

  return (
    <Card className={cn("shadow-none", !activa && "opacity-75")}>
      <CardHeader className="flex-row flex-wrap items-center justify-between gap-2 py-3.5 sm:py-4">
        <div className="flex min-w-0 flex-1 items-center gap-2">
          {onToggle ? (
            <button
              type="button"
              aria-expanded={expandida}
              onClick={onToggle}
              className="flex min-w-0 flex-1 cursor-pointer items-center gap-2 rounded-lg text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <MapPin className="size-4 shrink-0 text-primary" aria-hidden="true" />
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-1.5">
                  <CardTitle className="truncate text-sm sm:text-base">
                    {nombre?.trim() || `Sede ${index + 1}`}
                  </CardTitle>
                  <Badge variant={activa ? "success" : "neutral"} dot>
                    {activa ? "Activa" : "Inactiva"}
                  </Badge>
                  {esNueva ? <Badge variant="info">Nueva</Badge> : null}
                  {tieneError && !abierta ? <Badge variant="destructive">Revisar</Badge> : null}
                </div>
                {!expandida ? (
                  <p className="mt-0.5 truncate text-xs text-muted-foreground">
                    {direccion?.trim() || "Sin dirección"}
                    {municipio?.trim() ? ` · ${municipio}` : ""}
                  </p>
                ) : null}
              </div>
              <ChevronDown
                className={cn(
                  "size-4 shrink-0 text-muted-foreground transition-transform duration-150 ease-[cubic-bezier(0.23,1,0.32,1)]",
                  expandida && "rotate-180",
                )}
                aria-hidden="true"
              />
            </button>
          ) : (
            <>
              <CardTitle className="truncate text-base">
                {nombre?.trim() || `Sede ${index + 1}`}
              </CardTitle>
              <Badge variant={activa ? "success" : "neutral"} dot>
                {activa ? "Activa" : "Inactiva"}
              </Badge>
              {esNueva ? <Badge variant="info">Nueva</Badge> : null}
            </>
          )}
        </div>

        {editando && expandida ? (
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2">
              <input
                id={checkId}
                type="checkbox"
                className="size-4 cursor-pointer rounded border-input accent-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                {...register(`sedes.${index}.activa`)}
              />
              <Label htmlFor={checkId} className="cursor-pointer text-xs font-normal sm:text-sm">
                Sede activa
              </Label>
            </div>
            {esNueva ? (
              <Button type="button" variant="ghost" size="sm" onClick={onQuitar}>
                <Trash2 className="size-3.5" aria-hidden="true" />
                <span>Quitar</span>
              </Button>
            ) : null}
          </div>
        ) : null}
      </CardHeader>

      {expandida ? (
        <CardContent>
          <CamposSede prefijo={`sedes.${index}`} idBase={`sede-${index}`} />
        </CardContent>
      ) : null}
    </Card>
  );
}

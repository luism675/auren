"use client";

import { Eye, Pencil, Power } from "lucide-react";
import type { ServicioDto } from "../../contracts";
import { Badge } from "@/shared/presentation/ui/badge";
import { Button } from "@/shared/presentation/ui/button";

export function textoRefuerzo(dias: number | null): string {
  return dias !== null ? `Cada ${dias} días` : "Sin frecuencia";
}

export function CertificadoBadge({ requiere }: { requiere: boolean }) {
  return <Badge variant={requiere ? "info" : "neutral"}>{requiere ? "Requiere" : "Opcional"}</Badge>;
}

export function EstadoServicioBadge({ activo }: { activo: boolean }) {
  return (
    <Badge variant={activo ? "success" : "neutral"} dot>
      {activo ? "Activo" : "Inactivo"}
    </Badge>
  );
}

export function BotonesAccionServicioMovil({
  servicio,
  onVer,
  onEditar,
  onToggleActivo,
}: {
  servicio: ServicioDto;
  onVer: (s: ServicioDto) => void;
  onEditar: (s: ServicioDto) => void;
  onToggleActivo: (s: ServicioDto) => void;
}) {
  const accionEstado = servicio.activo ? "Desactivar" : "Activar";
  return (
    <div className="flex flex-wrap items-center justify-end gap-1.5">
      <Button
        type="button"
        variant="ghost"
        size="sm"
        onClick={() => onVer(servicio)}
        aria-label={`Ver ${servicio.nombre}`}
      >
        <Eye className="size-3.5 shrink-0" aria-hidden="true" />
        <span>Ver</span>
      </Button>
      <Button
        type="button"
        variant="ghost"
        size="sm"
        onClick={() => onEditar(servicio)}
        aria-label={`Editar ${servicio.nombre}`}
      >
        <Pencil className="size-3.5 shrink-0" aria-hidden="true" />
        <span>Editar</span>
      </Button>
      <Button
        type="button"
        variant="outline"
        size="sm"
        onClick={() => onToggleActivo(servicio)}
        aria-label={`${accionEstado} ${servicio.nombre}`}
      >
        <Power className="size-3.5 shrink-0" aria-hidden="true" />
        <span>{accionEstado}</span>
      </Button>
    </div>
  );
}

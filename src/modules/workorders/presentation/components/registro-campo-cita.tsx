"use client";

import { Clock, ExternalLink, Navigation } from "lucide-react";
import { formatFechaHora } from "@/shared/presentation/format";
import type { OrdenListaDto } from "../../contracts";

function RegistroPuntoCampo({
  titulo,
  fechaIso,
  lat,
  lng,
  precisionM,
}: {
  titulo: string;
  fechaIso: string;
  lat: number | null | undefined;
  lng: number | null | undefined;
  precisionM: number | null | undefined;
}) {
  const tieneGps = typeof lat === "number" && typeof lng === "number";
  return (
    <div className="flex flex-col gap-1 rounded-xl border border-border bg-card p-3.5 text-sm">
      <dt className="flex items-center gap-1.5 text-xs text-muted-foreground">
        <Clock className="size-3.5 shrink-0" aria-hidden="true" />
        <span>{titulo}</span>
      </dt>
      <dd className="font-medium text-foreground tabular-nums">{formatFechaHora(fechaIso)}</dd>
      {tieneGps ? (
        <a
          href={`https://maps.google.com/?q=${lat},${lng}`}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-0.5 inline-flex w-fit items-center gap-1 rounded text-xs font-medium text-primary hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <Navigation className="size-3 shrink-0" aria-hidden="true" />
          <span>Ver punto GPS</span>
          {typeof precisionM === "number" ? (
            <span className="text-muted-foreground tabular-nums">(±{precisionM} m)</span>
          ) : null}
          <ExternalLink className="size-3 shrink-0" aria-hidden="true" />
        </a>
      ) : null}
    </div>
  );
}

export function RegistroCampoCita({ orden }: { orden: OrdenListaDto }) {
  if (!orden.inicioReal && !orden.finReal) return null;

  return (
    <section className="flex flex-col gap-3">
      <h3 className="text-xs font-medium tracking-wide text-muted-foreground uppercase">
        Registro de campo
      </h3>
      <dl className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        {orden.inicioReal ? (
          <RegistroPuntoCampo
            titulo="Llegada al sitio"
            fechaIso={orden.inicioReal}
            lat={orden.inicioLat}
            lng={orden.inicioLng}
            precisionM={orden.inicioPrecisionM}
          />
        ) : null}
        {orden.finReal ? (
          <RegistroPuntoCampo
            titulo="Salida del sitio"
            fechaIso={orden.finReal}
            lat={orden.finLat}
            lng={orden.finLng}
            precisionM={orden.finPrecisionM}
          />
        ) : null}
      </dl>
    </section>
  );
}

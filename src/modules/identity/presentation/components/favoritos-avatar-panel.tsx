"use client";

import { Star, X } from "lucide-react";
import {
  AvatarSvgPreview,
  type PreferenciaAvatar,
} from "@/shared/presentation/layout/avatar-perfil-selector";
import { cn } from "@/shared/presentation/ui/utils";

interface FavoritosAvatarPanelProps {
  seedBase: string;
  prefActual: PreferenciaAvatar;
  loteActual: number;
  favoritosLotes: number[];
  favoritosIconos: PreferenciaAvatar[];
  onSeleccionarLote: (lote: number) => void;
  onQuitarLote: (lote: number) => void;
  onAplicarIcono: (fav: PreferenciaAvatar) => void;
  onQuitarIcono: (fav: PreferenciaAvatar) => void;
}

function resumenCantidad(cantidad: number, singular: string, plural: string): string {
  return `${cantidad} ${cantidad === 1 ? singular : plural}`;
}

export function FavoritosAvatarPanel({
  seedBase,
  prefActual,
  loteActual,
  favoritosLotes,
  favoritosIconos,
  onSeleccionarLote,
  onQuitarLote,
  onAplicarIcono,
  onQuitarIcono,
}: FavoritosAvatarPanelProps) {
  const sinFavoritos = favoritosLotes.length === 0 && favoritosIconos.length === 0;

  if (sinFavoritos) {
    return (
      <div className="flex items-center gap-3 rounded-2xl border border-dashed border-border bg-surface-subtle/25 px-4 py-3 text-xs text-muted-foreground">
        <Star className="size-4 shrink-0 text-warning" aria-hidden="true" />
        <p className="leading-relaxed">
          Marca con la estrella tus personajes favoritos o guarda un lote para volver a ellos en un toque.
        </p>
      </div>
    );
  }

  const partesResumen = [
    favoritosIconos.length > 0
      ? resumenCantidad(favoritosIconos.length, "personaje", "personajes")
      : null,
    favoritosLotes.length > 0
      ? resumenCantidad(favoritosLotes.length, "lote", "lotes")
      : null,
  ].filter(Boolean);

  return (
    <div
      className={cn(
        "flex flex-col gap-3 rounded-2xl border border-border bg-surface-subtle/35 p-3.5",
        "transition-[opacity,transform] duration-200 ease-[cubic-bezier(0.23,1,0.32,1)]",
        "starting:scale-[0.985] starting:opacity-0 motion-reduce:starting:scale-100",
      )}
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-xs font-semibold text-foreground">Favoritos guardados</p>
        <span className="text-xs text-muted-foreground tabular-nums">
          {partesResumen.join(" · ")}
        </span>
      </div>

      {favoritosLotes.length > 0 ? (
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs text-muted-foreground">Lotes:</span>
          {favoritosLotes.map((loteFav) => (
            <div
              key={loteFav}
              className={cn(
                "inline-flex items-center gap-1 rounded-full border py-0.5 pr-1 pl-2.5 text-xs transition-colors duration-150",
                loteActual === loteFav
                  ? "border-primary bg-primary/10 font-medium text-primary"
                  : "border-border bg-card text-foreground",
              )}
            >
              <button
                type="button"
                onClick={() => onSeleccionarLote(loteFav)}
                className="min-h-6 cursor-pointer rounded-full px-1 select-none touch-manipulation active:scale-[0.97] hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring tabular-nums"
              >
                Lote #{loteFav + 1}
              </button>
              <button
                type="button"
                aria-label={`Quitar Lote #${loteFav + 1} de favoritos`}
                onClick={() => onQuitarLote(loteFav)}
                className="flex size-6 cursor-pointer items-center justify-center rounded-full text-muted-foreground transition-colors duration-150 select-none touch-manipulation active:scale-[0.94] hover:bg-surface-subtle hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <X className="size-3" aria-hidden="true" />
              </button>
            </div>
          ))}
        </div>
      ) : null}

      {favoritosIconos.length > 0 ? (
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 md:grid-cols-4 2xl:grid-cols-6">
          {favoritosIconos.map((fav) => {
            const activo =
              prefActual.styleId === fav.styleId && prefActual.variacion === fav.variacion;
            return (
              <div
                key={`${fav.styleId}:${fav.variacion}`}
                className={cn(
                  "group flex min-w-0 items-center gap-1 rounded-xl border p-1.5 transition-[border-color,background-color,box-shadow] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)]",
                  activo
                    ? "border-primary bg-primary/10 ring-2 ring-primary"
                    : "border-border bg-card [@media(hover:hover)_and_(pointer:fine)]:hover:border-primary/40",
                )}
              >
                <button
                  type="button"
                  aria-pressed={activo}
                  title={`Aplicar ${fav.variacion}`}
                  onClick={() => onAplicarIcono(fav)}
                  className="flex min-w-0 flex-1 cursor-pointer items-center gap-2 rounded-lg p-0.5 text-left select-none touch-manipulation transition-transform duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  <AvatarSvgPreview
                    styleId={fav.styleId}
                    seed={`${seedBase}-${fav.variacion}`}
                    size={40}
                    className="size-8 shrink-0"
                  />
                  <span className="min-w-0 truncate text-xs font-medium text-foreground">
                    {fav.variacion}
                  </span>
                </button>
                <button
                  type="button"
                  aria-label={`Quitar ${fav.variacion} de favoritos`}
                  onClick={() => onQuitarIcono(fav)}
                  className={cn(
                    "flex size-6 shrink-0 cursor-pointer items-center justify-center rounded-lg text-muted-foreground select-none touch-manipulation",
                    "transition-[opacity,transform,color,background-color] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] active:scale-[0.92]",
                    "opacity-75 [@media(hover:hover)_and_(pointer:fine)]:opacity-0 [@media(hover:hover)_and_(pointer:fine)]:group-hover:opacity-100 [@media(hover:hover)_and_(pointer:fine)]:group-focus-within:opacity-100",
                    "hover:bg-surface-subtle hover:text-foreground focus-visible:opacity-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                  )}
                >
                  <X className="size-3.5" aria-hidden="true" />
                </button>
              </div>
            );
          })}
        </div>
      ) : null}
    </div>
  );
}

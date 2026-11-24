"use client";

import { X } from "lucide-react";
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
  if (favoritosLotes.length === 0 && favoritosIconos.length === 0) {
    return null;
  }

  return (
    <div className="space-y-3 rounded-2xl border border-border bg-surface-subtle/30 p-4">
      <p className="text-xs font-semibold tracking-wider text-muted-foreground uppercase">
        Favoritos guardados
      </p>
      {favoritosLotes.length > 0 ? (
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs text-muted-foreground">Lotes:</span>
          {favoritosLotes.map((loteFav) => (
            <div
              key={loteFav}
              className={cn(
                "inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-xs",
                loteActual === loteFav
                  ? "border-primary bg-primary/10 font-medium text-primary"
                  : "border-border bg-card text-foreground",
              )}
            >
              <button
                type="button"
                onClick={() => onSeleccionarLote(loteFav)}
                className="cursor-pointer hover:underline"
              >
                Lote #{loteFav + 1}
              </button>
              <button
                type="button"
                aria-label={`Quitar Lote #${loteFav + 1} de favoritos`}
                onClick={() => onQuitarLote(loteFav)}
                className="cursor-pointer text-muted-foreground hover:text-foreground"
              >
                <X className="h-3 w-3" aria-hidden="true" />
              </button>
            </div>
          ))}
        </div>
      ) : null}
      {favoritosIconos.length > 0 ? (
        <div className="grid grid-cols-4 gap-2.5 sm:grid-cols-8">
          {favoritosIconos.map((fav) => {
            const activo =
              prefActual.styleId === fav.styleId && prefActual.variacion === fav.variacion;
            return (
              <div key={`${fav.styleId}:${fav.variacion}`} className="group relative">
                <button
                  type="button"
                  onClick={() => onAplicarIcono(fav)}
                  className={cn(
                    "flex w-full cursor-pointer flex-col items-center gap-1 rounded-xl border p-2 transition-all",
                    activo
                      ? "border-primary bg-primary/10 ring-2 ring-primary"
                      : "border-border bg-card hover:border-primary/40",
                  )}
                >
                  <AvatarSvgPreview
                    styleId={fav.styleId}
                    seed={`${seedBase}-${fav.variacion}`}
                    size={48}
                    className="h-11 w-11"
                  />
                  <span className="max-w-full truncate text-[10px] font-medium text-muted-foreground">
                    {fav.variacion}
                  </span>
                </button>
                <button
                  type="button"
                  aria-label={`Quitar ${fav.variacion} de favoritos`}
                  onClick={() => onQuitarIcono(fav)}
                  className="absolute top-1 right-1 rounded-full p-0.5 text-muted-foreground opacity-0 transition-opacity group-hover:opacity-100 hover:text-foreground focus-visible:opacity-100"
                >
                  <X className="h-3 w-3" aria-hidden="true" />
                </button>
              </div>
            );
          })}
        </div>
      ) : null}
    </div>
  );
}

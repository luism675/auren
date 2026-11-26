"use client";

import { Bookmark, ChevronLeft, RefreshCw, Shuffle, Star } from "lucide-react";
import {
  AVATAR_VARIACIONES_GALERIA,
  AvatarSvgPreview,
  type AvatarStyleId,
  type PreferenciaAvatar,
} from "@/shared/presentation/layout/avatar-perfil-selector";
import { Badge } from "@/shared/presentation/ui/badge";
import { Button } from "@/shared/presentation/ui/button";
import { cn } from "@/shared/presentation/ui/utils";

export function GridPersonajesAvatar({
  seedBase,
  styleId,
  styleLabel,
  variacionActiva,
  lote,
  esFavoritoLote,
  esFavoritoIcono,
  onAnteriorLote,
  onSiguienteLote,
  onSorpresa,
  onToggleFavoritoLote,
  onSeleccionarVariacion,
  onToggleFavoritoIcono,
}: {
  seedBase: string;
  styleId: AvatarStyleId;
  styleLabel: string;
  variacionActiva: string;
  lote: number;
  esFavoritoLote: boolean;
  esFavoritoIcono: (fav: PreferenciaAvatar) => boolean;
  onAnteriorLote: () => void;
  onSiguienteLote: () => void;
  onSorpresa: () => void;
  onToggleFavoritoLote: () => void;
  onSeleccionarVariacion: (variacion: string) => void;
  onToggleFavoritoIcono: (fav: PreferenciaAvatar) => void;
}) {
  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-col gap-2 xl:flex-row xl:items-center xl:justify-between">
        <div className="flex flex-wrap items-center gap-2">
          <p className="text-xs font-semibold text-muted-foreground">
            2. Elige un personaje
          </p>
          <Badge variant="neutral" className="tabular-nums">
            {styleLabel} · Lote #{lote + 1}
          </Badge>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {lote > 0 ? (
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={onAnteriorLote}
              aria-label="Lote anterior"
            >
              <ChevronLeft className="size-3.5 shrink-0" aria-hidden="true" />
              <span>Anterior</span>
            </Button>
          ) : null}

          <Button type="button" variant="outline" size="sm" onClick={onSiguienteLote}>
            <RefreshCw
              className="size-3.5 shrink-0 transition-transform duration-250 ease-[cubic-bezier(0.23,1,0.32,1)] motion-reduce:transition-none"
              style={{ transform: `rotate(${lote * 180}deg)` }}
              aria-hidden="true"
            />
            <span>Nuevo lote</span>
          </Button>

          <Button type="button" variant="outline" size="sm" onClick={onSorpresa}>
            <Shuffle className="size-3.5 shrink-0 text-primary" aria-hidden="true" />
            <span>Sorpresa</span>
          </Button>

          <Button
            type="button"
            variant={esFavoritoLote ? "secondary" : "outline"}
            size="sm"
            onClick={onToggleFavoritoLote}
          >
            <Bookmark
              className={cn(
                "size-3.5 shrink-0",
                esFavoritoLote && "fill-current text-primary",
              )}
              aria-hidden="true"
            />
            <span>{esFavoritoLote ? "Guardado" : "Guardar lote"}</span>
          </Button>
        </div>
      </div>

      <div
        key={lote}
        role="group"
        aria-label={`Avatares disponibles de ${styleLabel}, Lote #${lote + 1}`}
        className={cn(
          "grid grid-cols-2 gap-2 sm:grid-cols-4 2xl:grid-cols-8",
          "transition-[opacity,transform] duration-200 ease-[cubic-bezier(0.23,1,0.32,1)]",
          "starting:scale-[0.985] starting:opacity-0 motion-reduce:starting:scale-100",
        )}
      >
        {AVATAR_VARIACIONES_GALERIA.map((baseVar) => {
          const variacion = lote === 0 ? baseVar : `${baseVar}-${lote}`;
          const seleccionado = variacionActiva === variacion;
          const favorito = esFavoritoIcono({ styleId, variacion });
          return (
            <div
              key={variacion}
              className={cn(
                "group relative flex min-w-0 items-center gap-1 rounded-xl border p-1.5 2xl:flex-col 2xl:gap-0 2xl:p-2",
                "transition-[border-color,background-color,box-shadow] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)]",
                seleccionado
                  ? "border-primary bg-primary/10 ring-2 ring-primary"
                  : "border-border bg-card [@media(hover:hover)_and_(pointer:fine)]:hover:border-primary/40 [@media(hover:hover)_and_(pointer:fine)]:hover:bg-surface-subtle/60",
              )}
            >
              <button
                type="button"
                aria-pressed={seleccionado}
                aria-label={`Elegir variación ${variacion}`}
                onClick={() => onSeleccionarVariacion(variacion)}
                className="flex min-w-0 flex-1 cursor-pointer items-center gap-2 rounded-lg p-0.5 text-left select-none touch-manipulation transition-transform duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring 2xl:w-full 2xl:flex-col 2xl:items-center 2xl:gap-1.5 2xl:pt-2 2xl:text-center"
              >
                <AvatarSvgPreview
                  styleId={styleId}
                  seed={`${seedBase}-${variacion}`}
                  size={48}
                  className="size-9 shrink-0 transition-transform duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] [@media(hover:hover)_and_(pointer:fine)]:group-hover:scale-[1.06] 2xl:size-11"
                />
                <span
                  className={cn(
                    "min-w-0 max-w-full truncate text-xs font-medium 2xl:text-[11px]",
                    seleccionado ? "font-semibold text-foreground" : "text-foreground",
                  )}
                >
                  {baseVar}
                </span>
              </button>

              <button
                type="button"
                aria-pressed={favorito}
                aria-label={
                  favorito
                    ? `Quitar ${variacion} de favoritos`
                    : `Guardar ${variacion} en favoritos`
                }
                onClick={() => onToggleFavoritoIcono({ styleId, variacion })}
                className={cn(
                  "flex size-7 shrink-0 cursor-pointer items-center justify-center rounded-lg select-none touch-manipulation 2xl:absolute 2xl:top-1 2xl:right-1 2xl:size-6",
                  "transition-[opacity,transform,color,background-color] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] active:scale-[0.9]",
                  "focus-visible:opacity-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                  favorito
                    ? "text-warning opacity-100"
                    : "text-muted-foreground opacity-65 [@media(hover:hover)_and_(pointer:fine)]:opacity-0 [@media(hover:hover)_and_(pointer:fine)]:group-hover:opacity-100 [@media(hover:hover)_and_(pointer:fine)]:group-focus-within:opacity-100 [@media(hover:hover)_and_(pointer:fine)]:hover:bg-surface-subtle [@media(hover:hover)_and_(pointer:fine)]:hover:text-warning",
                )}
              >
                <Star
                  className={cn("size-3.5", favorito && "fill-current")}
                  aria-hidden="true"
                />
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
}

"use client";

import { useId } from "react";
import { Check, Sparkles, Star } from "lucide-react";
import {
  AvatarSvgPreview,
  type AvatarStyleId,
} from "@/shared/presentation/layout/avatar-perfil-selector";
import { Badge } from "@/shared/presentation/ui/badge";
import { Button } from "@/shared/presentation/ui/button";
import { Input } from "@/shared/presentation/ui/input";
import { Label } from "@/shared/presentation/ui/label";
import { cn } from "@/shared/presentation/ui/utils";

export function SemillaPersonalizadaAvatar({
  seedBase,
  styleId,
  variacionActual,
  semillaPersonalizada,
  semillaActivaPersonalizada,
  favoritoActual,
  guardando,
  onSemillaChange,
  onAplicar,
  onToggleFavorito,
}: {
  seedBase: string;
  styleId: AvatarStyleId;
  variacionActual: string;
  semillaPersonalizada: string;
  semillaActivaPersonalizada: boolean;
  favoritoActual: boolean;
  guardando: boolean;
  onSemillaChange: (next: string) => void;
  onAplicar: () => void;
  onToggleFavorito: (semillaObjetivo: string) => void;
}) {
  const customSeedId = useId();
  const semillaLimpia = semillaPersonalizada.trim();
  const semillaYaAplicada =
    Boolean(semillaLimpia) && semillaLimpia === variacionActual;
  const semillaPreview = semillaLimpia || variacionActual;

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        onAplicar();
      }}
      className="flex flex-col gap-3 rounded-2xl border border-border bg-surface-subtle/35 p-3.5 2xl:flex-row 2xl:items-center 2xl:justify-between 2xl:gap-4"
    >
      <div className="flex min-w-0 flex-col gap-0.5">
        <div className="flex flex-wrap items-center gap-2">
          <Label htmlFor={customSeedId} className="text-xs font-semibold">
            Semilla personalizada
          </Label>
          {semillaActivaPersonalizada ? (
            <Badge variant="success" dot className="max-w-full font-mono text-[11px]">
              <span className="truncate">Activa: {variacionActual}</span>
            </Badge>
          ) : null}
        </div>
        <p className="text-xs text-muted-foreground">
          Escribe una palabra o apodo para previsualizar y guardar un avatar único.
        </p>
      </div>

      <div className="flex w-full flex-wrap items-center gap-2 sm:flex-nowrap 2xl:w-auto 2xl:min-w-[460px]">
        <AvatarSvgPreview
          styleId={styleId}
          seed={`${seedBase}-${semillaPreview}`}
          size={44}
          className={cn(
            "size-10 shrink-0 ring-1 transition-[ring-color] duration-150",
            semillaLimpia ? "ring-primary/50" : "ring-border",
          )}
        />
        <Input
          id={customSeedId}
          type="text"
          maxLength={100}
          enterKeyHint="done"
          value={semillaPersonalizada}
          onChange={(e) => onSemillaChange(e.target.value)}
          placeholder="Ej. halcon-medellin"
          className="min-w-0 flex-1 text-base sm:text-sm"
        />
        <div className="flex w-full items-center gap-2 sm:w-auto">
          <Button
            type="submit"
            variant={semillaYaAplicada ? "secondary" : "primary"}
            disabled={!semillaLimpia || semillaYaAplicada || guardando}
            className="flex-1 sm:flex-initial"
          >
            {semillaYaAplicada ? (
              <Check className="size-4 shrink-0" aria-hidden="true" />
            ) : (
              <Sparkles className="size-4 shrink-0" aria-hidden="true" />
            )}
            <span>{semillaYaAplicada ? "Aplicada" : "Aplicar"}</span>
          </Button>
          <Button
            type="button"
            variant="outline"
            size="icon"
            disabled={!semillaLimpia}
            aria-pressed={favoritoActual}
            aria-label={
              favoritoActual
                ? "Quitar semilla personalizada de favoritos"
                : "Guardar semilla personalizada en favoritos"
            }
            title={favoritoActual ? "Quitar de favoritos" : "Guardar en favoritos"}
            onClick={() => {
              if (semillaLimpia) onToggleFavorito(semillaLimpia);
            }}
            className={cn(
              "shrink-0 rounded-xl",
              favoritoActual && "border-warning/40 bg-warning-soft/50 text-warning",
            )}
          >
            <Star
              className={cn("size-4", favoritoActual && "fill-current")}
              aria-hidden="true"
            />
          </Button>
        </div>
      </div>
    </form>
  );
}

"use client";

import { useEffect, useMemo, useState } from "react";
import { Avatar, Style } from "@dicebear/core";
import avataaarsNeutralDef from "@dicebear/styles/avataaars-neutral.json" with { type: "json" };
import crittersDef from "@dicebear/styles/critters.json" with { type: "json" };
import funEmojiDef from "@dicebear/styles/fun-emoji.json" with { type: "json" };
import { cn } from "@/shared/presentation/ui/utils";

export type AvatarStyleId = "fun-emoji" | "critters" | "avataaars-neutral";

export interface AvatarStyleEntry {
  id: AvatarStyleId;
  label: string;
  descripcion: string;
  style: Style;
}

export const AVATAR_STYLES: readonly AvatarStyleEntry[] = [
  {
    id: "fun-emoji",
    label: "Fun Emoji",
    descripcion: "Expresiones ilustradas y coloridas",
    style: new Style(funEmojiDef),
  },
  {
    id: "critters",
    label: "Critters",
    descripcion: "Personajes y criaturas amigables",
    style: new Style(crittersDef),
  },
  {
    id: "avataaars-neutral",
    label: "Avataaars Neutral",
    descripcion: "Retratos minimalistas de equipo",
    style: new Style(avataaarsNeutralDef),
  },
] as const;

export const AVATAR_VARIACIONES_GALERIA = [
  "aurora",
  "bosque",
  "cumbre",
  "delta",
  "esmeralda",
  "faro",
  "guadua",
  "horizonte",
  "iris",
  "jade",
  "kripton",
  "loto",
  "manglar",
  "nevado",
  "orquidea",
  "paramo",
] as const;

export interface PreferenciaAvatar {
  styleId: AvatarStyleId;
  variacion: string;
}

const DEFAULT_PREF: PreferenciaAvatar = {
  styleId: "fun-emoji",
  variacion: "aurora",
};

const AVATAR_EVENT = "auren:avatar-updated";

export function parsearAvatarConfig(valor?: string | null): PreferenciaAvatar {
  if (!valor) return DEFAULT_PREF;
  const idx = valor.indexOf(":");
  if (idx <= 0) return DEFAULT_PREF;
  const styleCandidate = valor.slice(0, idx) as AvatarStyleId;
  const variacion = valor.slice(idx + 1).trim();
  const validStyle = AVATAR_STYLES.some((s) => s.id === styleCandidate);
  return {
    styleId: validStyle ? styleCandidate : DEFAULT_PREF.styleId,
    variacion: variacion.length > 0 ? variacion : DEFAULT_PREF.variacion,
  };
}

export function serializarAvatarConfig(pref: PreferenciaAvatar): string {
  return `${pref.styleId}:${pref.variacion}`;
}

export function notificarCambioAvatar(seedBase: string, next: PreferenciaAvatar): void {
  if (typeof window === "undefined") return;
  window.dispatchEvent(
    new CustomEvent<{ seedBase: string; pref: PreferenciaAvatar }>(AVATAR_EVENT, {
      detail: { seedBase, pref: next },
    }),
  );
}

export function usePreferenciaAvatar(seedBase: string, avatarPersistido?: string | null) {
  const [override, setOverride] = useState<{
    seedBase: string;
    avatarBase: string | null | undefined;
    pref: PreferenciaAvatar;
  } | null>(null);

  useEffect(() => {
    function onAvatarUpdate(event: Event) {
      const custom = event as CustomEvent<{ seedBase: string; pref: PreferenciaAvatar }>;
      if (custom.detail?.seedBase === seedBase) {
        setOverride({
          seedBase,
          avatarBase: avatarPersistido,
          pref: custom.detail.pref,
        });
      }
    }
    window.addEventListener(AVATAR_EVENT, onAvatarUpdate);
    return () => window.removeEventListener(AVATAR_EVENT, onAvatarUpdate);
  }, [seedBase, avatarPersistido]);

  const pref = useMemo<PreferenciaAvatar>(() => {
    if (
      override &&
      override.seedBase === seedBase &&
      override.avatarBase === avatarPersistido
    ) {
      return override.pref;
    }
    return parsearAvatarConfig(avatarPersistido);
  }, [override, seedBase, avatarPersistido]);

  function actualizar(next: PreferenciaAvatar) {
    setOverride({ seedBase, avatarBase: avatarPersistido, pref: next });
    notificarCambioAvatar(seedBase, next);
  }

  return { pref, actualizar };
}

export function generarAvatarSvg(styleId: AvatarStyleId, seed: string, size = 64): string {
  const entry = AVATAR_STYLES.find((s) => s.id === styleId) ?? AVATAR_STYLES[0]!;
  const avatar = new Avatar(entry.style, {
    seed,
    size,
    borderRadius: 50,
  });
  return avatar.toString();
}

export function AvatarSvgPreview({
  styleId,
  seed,
  size = 64,
  className,
}: {
  styleId: AvatarStyleId;
  seed: string;
  size?: number;
  className?: string;
}) {
  const svgMarkup = useMemo(() => generarAvatarSvg(styleId, seed, size), [styleId, seed, size]);
  return (
    <span
      aria-hidden="true"
      className={cn(
        "inline-flex shrink-0 items-center justify-center overflow-hidden rounded-full bg-surface-subtle [&>svg]:h-full [&>svg]:w-full",
        className,
      )}
      dangerouslySetInnerHTML={{ __html: svgMarkup }}
    />
  );
}

export function AvatarPerfilActual({
  seedBase,
  avatar,
  className = "h-9 w-9",
}: {
  seedBase: string;
  avatar?: string | null;
  className?: string;
}) {
  const { pref } = usePreferenciaAvatar(seedBase, avatar);
  return (
    <AvatarSvgPreview
      styleId={pref.styleId}
      seed={`${seedBase}-${pref.variacion}`}
      className={className}
    />
  );
}

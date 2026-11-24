"use client";

import { useState } from "react";
import type { PreferenciaAvatar } from "@/shared/presentation/layout/avatar-perfil-selector";
import { toast } from "@/shared/presentation/ui/toast";
import type { AvatarFavoritosDto } from "../../contracts";
import { useActualizarMiPerfil } from "./use-usuarios";

interface FavoritosAvatarState {
  iconos: PreferenciaAvatar[];
  lotes: number[];
}

function normalizarFavoritos(inicial?: AvatarFavoritosDto | null): FavoritosAvatarState {
  return {
    iconos: (inicial?.iconos ?? []) as PreferenciaAvatar[],
    lotes: inicial?.lotes ?? [],
  };
}

export function useFavoritosAvatar(favoritosIniciales?: AvatarFavoritosDto | null) {
  const actualizarPerfil = useActualizarMiPerfil();
  const [state, setState] = useState<FavoritosAvatarState>(() =>
    normalizarFavoritos(favoritosIniciales),
  );

  function persistir(next: FavoritosAvatarState) {
    const anterior = state;
    setState(next);
    actualizarPerfil.mutate(
      { avatarFavoritos: next },
      {
        onError: (err) => {
          setState(anterior);
          toast.error(
            err instanceof Error
              ? err.message
              : "No pudimos guardar tus favoritos en la base de datos",
          );
        },
      },
    );
  }

  function esFavoritoIcono(item: PreferenciaAvatar): boolean {
    return state.iconos.some(
      (f) => f.styleId === item.styleId && f.variacion === item.variacion,
    );
  }

  function toggleFavoritoIcono(item: PreferenciaAvatar): boolean {
    const existe = esFavoritoIcono(item);
    const iconos = existe
      ? state.iconos.filter(
          (f) => !(f.styleId === item.styleId && f.variacion === item.variacion),
        )
      : [item, ...state.iconos];
    persistir({ ...state, iconos });
    return !existe;
  }

  function esFavoritoLote(lote: number): boolean {
    return state.lotes.includes(lote);
  }

  function toggleFavoritoLote(lote: number): boolean {
    const existe = esFavoritoLote(lote);
    const lotes = existe
      ? state.lotes.filter((l) => l !== lote)
      : [lote, ...state.lotes].sort((a, b) => a - b);
    persistir({ ...state, lotes });
    return !existe;
  }

  return {
    favoritosIconos: state.iconos,
    favoritosLotes: state.lotes,
    esFavoritoIcono,
    toggleFavoritoIcono,
    esFavoritoLote,
    toggleFavoritoLote,
  };
}

"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Check, Loader2 } from "lucide-react";
import {
  AVATAR_STYLES,
  AVATAR_VARIACIONES_GALERIA,
  AvatarSvgPreview,
  serializarAvatarConfig,
  usePreferenciaAvatar,
  type AvatarStyleId,
  type PreferenciaAvatar,
} from "@/shared/presentation/layout/avatar-perfil-selector";
import { Badge } from "@/shared/presentation/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/shared/presentation/ui/card";
import { toast } from "@/shared/presentation/ui/toast";
import { cn } from "@/shared/presentation/ui/utils";
import type { AvatarFavoritosDto } from "../../contracts";
import { useFavoritosAvatar } from "../hooks/use-favoritos-avatar";
import { useActualizarMiPerfil } from "../hooks/use-usuarios";
import { FavoritosAvatarPanel } from "./favoritos-avatar-panel";
import { GridPersonajesAvatar } from "./grid-personajes-avatar";
import { SemillaPersonalizadaAvatar } from "./semilla-personalizada-avatar";

function esVariacionDeGaleria(variacion: string): boolean {
  return AVATAR_VARIACIONES_GALERIA.some((base) => {
    if (variacion === base) return true;
    if (!variacion.startsWith(`${base}-`)) return false;
    return /^\d+$/.test(variacion.slice(base.length + 1));
  });
}

export function GaleriaAvatarPerfil({
  seedBase,
  avatarActual,
  favoritosActuales,
}: {
  seedBase: string;
  avatarActual?: string | null;
  favoritosActuales?: AvatarFavoritosDto | null;
}) {
  const router = useRouter();
  const { pref, actualizar } = usePreferenciaAvatar(seedBase, avatarActual);
  const actualizarPerfil = useActualizarMiPerfil();
  const [lote, setLote] = useState(0);
  const [semillaPersonalizada, setSemillaPersonalizada] = useState(() =>
    !esVariacionDeGaleria(pref.variacion) ? pref.variacion : "",
  );
  const {
    favoritosIconos,
    favoritosLotes,
    esFavoritoIcono,
    toggleFavoritoIcono,
    esFavoritoLote,
    toggleFavoritoLote,
  } = useFavoritosAvatar(favoritosActuales);

  const estiloActivo =
    AVATAR_STYLES.find((s) => s.id === pref.styleId) ?? AVATAR_STYLES[0]!;
  const semillaLimpia = semillaPersonalizada.trim();
  const semillaActivaPersonalizada = !esVariacionDeGaleria(pref.variacion);
  const favoritoActual =
    Boolean(semillaLimpia) &&
    esFavoritoIcono({
      styleId: pref.styleId,
      variacion: semillaLimpia,
    });

  function guardarAvatar(next: PreferenciaAvatar, mensajeExito?: string) {
    const anterior = pref;
    actualizar(next);
    actualizarPerfil.mutate(
      { avatar: serializarAvatarConfig(next) },
      {
        onSuccess: () => {
          if (mensajeExito) toast.success(mensajeExito);
          router.refresh();
        },
        onError: (err) => {
          actualizar(anterior);
          toast.error(
            err instanceof Error
              ? err.message
              : "No pudimos guardar tu avatar en la base de datos",
          );
        },
      },
    );
  }

  function seleccionarEstilo(styleId: AvatarStyleId) {
    guardarAvatar({ styleId, variacion: pref.variacion }, "Colección de avatar guardada");
  }

  function seleccionarVariacion(variacion: string) {
    setSemillaPersonalizada("");
    guardarAvatar({ styleId: pref.styleId, variacion }, "Avatar actualizado en tu perfil");
  }

  function aplicarSorpresa() {
    const candidatas = AVATAR_VARIACIONES_GALERIA.map((baseVar) =>
      lote === 0 ? baseVar : `${baseVar}-${lote}`,
    ).filter((v) => v !== pref.variacion);
    const pool = candidatas.length > 0 ? candidatas : [...AVATAR_VARIACIONES_GALERIA];
    const elegida = pool[Math.floor(Math.random() * pool.length)] ?? pool[0]!;
    setSemillaPersonalizada("");
    guardarAvatar({ styleId: pref.styleId, variacion: elegida }, "Avatar sorpresa aplicado");
  }

  function aplicarSemillaPersonalizada() {
    if (!semillaLimpia) return;
    guardarAvatar(
      { styleId: pref.styleId, variacion: semillaLimpia },
      "Avatar personalizado guardado",
    );
  }

  function handleEstiloKeyDown(index: number, event: React.KeyboardEvent<HTMLButtonElement>) {
    if (
      event.key !== "ArrowRight" &&
      event.key !== "ArrowDown" &&
      event.key !== "ArrowLeft" &&
      event.key !== "ArrowUp"
    ) {
      return;
    }
    event.preventDefault();
    const delta = event.key === "ArrowRight" || event.key === "ArrowDown" ? 1 : -1;
    const next = AVATAR_STYLES[(index + delta + AVATAR_STYLES.length) % AVATAR_STYLES.length];
    if (next) seleccionarEstilo(next.id);
  }

  return (
    <Card className="flex flex-col 2xl:h-full">
      <CardHeader className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex min-w-0 flex-col gap-1">
          <CardTitle>Avatar e identidad visual</CardTitle>
          <CardDescription>
            Elige el estilo y el personaje que te representa en la barra lateral y en el panel de trabajo.
          </CardDescription>
        </div>
        <div className="flex shrink-0 items-center gap-2" aria-live="polite">
          {actualizarPerfil.isPending ? (
            <Badge variant="info" className="gap-1.5">
              <Loader2 className="size-3 animate-spin" aria-hidden="true" />
              <span>Guardando</span>
            </Badge>
          ) : null}
        </div>
      </CardHeader>

      <CardContent className="flex flex-1 flex-col gap-5">
        <div className="flex flex-col gap-2">
          <p className="text-xs font-semibold text-muted-foreground">1. Colección de estilos</p>
          <div role="radiogroup" aria-label="Colección de avatares" className="grid gap-2.5 sm:grid-cols-3">
            {AVATAR_STYLES.map((style, index) => {
              const activo = pref.styleId === style.id;
              return (
                <button
                  key={style.id}
                  type="button"
                  role="radio"
                  aria-checked={activo}
                  onClick={() => seleccionarEstilo(style.id)}
                  onKeyDown={(e) => handleEstiloKeyDown(index, e)}
                  className={cn(
                    "flex cursor-pointer items-center gap-3 rounded-xl border p-2.5 text-left select-none touch-manipulation",
                    "transition-[transform,border-color,background-color,box-shadow] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)]",
                    "active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                    activo
                      ? "border-primary bg-primary/5 ring-2 ring-primary/20"
                      : "border-border bg-card [@media(hover:hover)_and_(pointer:fine)]:hover:border-primary/35 [@media(hover:hover)_and_(pointer:fine)]:hover:bg-surface-subtle/50",
                  )}
                >
                  <AvatarSvgPreview
                    styleId={style.id}
                    seed={`${seedBase}-${pref.variacion}`}
                    size={48}
                    className="size-11 shrink-0"
                  />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <p className="truncate text-sm font-semibold text-foreground">{style.label}</p>
                      {activo ? (
                        <span className="flex size-5 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground transition-[transform,opacity] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] starting:scale-90 starting:opacity-0">
                          <Check className="size-3" aria-hidden="true" />
                        </span>
                      ) : null}
                    </div>
                    <p className="mt-0.5 text-xs leading-snug text-muted-foreground">{style.descripcion}</p>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        <GridPersonajesAvatar
          seedBase={seedBase}
          styleId={pref.styleId}
          styleLabel={estiloActivo.label}
          variacionActiva={pref.variacion}
          lote={lote}
          esFavoritoLote={esFavoritoLote(lote)}
          esFavoritoIcono={esFavoritoIcono}
          onAnteriorLote={() => setLote((prev) => Math.max(0, prev - 1))}
          onSiguienteLote={() => setLote((prev) => prev + 1)}
          onSorpresa={aplicarSorpresa}
          onToggleFavoritoLote={() => {
            const guardado = toggleFavoritoLote(lote);
            toast.success(
              guardado ? `Lote #${lote + 1} guardado en favoritos` : `Lote #${lote + 1} quitado de favoritos`,
            );
          }}
          onSeleccionarVariacion={seleccionarVariacion}
          onToggleFavoritoIcono={toggleFavoritoIcono}
        />

        <div className="mt-auto flex flex-col gap-4">
          <SemillaPersonalizadaAvatar
            seedBase={seedBase}
            styleId={pref.styleId}
            variacionActual={pref.variacion}
            semillaPersonalizada={semillaPersonalizada}
            semillaActivaPersonalizada={semillaActivaPersonalizada}
            favoritoActual={favoritoActual}
            guardando={actualizarPerfil.isPending}
            onSemillaChange={setSemillaPersonalizada}
            onAplicar={aplicarSemillaPersonalizada}
            onToggleFavorito={(semillaObjetivo) => {
              const agregado = toggleFavoritoIcono({
                styleId: pref.styleId,
                variacion: semillaObjetivo,
              });
              toast.success(
                agregado
                  ? `Avatar "${semillaObjetivo}" guardado en favoritos`
                  : `Avatar "${semillaObjetivo}" quitado de favoritos`,
              );
            }}
          />

          <FavoritosAvatarPanel
            seedBase={seedBase}
            prefActual={pref}
            loteActual={lote}
            favoritosLotes={favoritosLotes}
            favoritosIconos={favoritosIconos}
            onSeleccionarLote={setLote}
            onQuitarLote={toggleFavoritoLote}
            onAplicarIcono={(fav) => {
              setSemillaPersonalizada(!esVariacionDeGaleria(fav.variacion) ? fav.variacion : "");
              guardarAvatar(fav, "Avatar favorito aplicado");
            }}
            onQuitarIcono={toggleFavoritoIcono}
          />
        </div>
      </CardContent>
    </Card>
  );
}

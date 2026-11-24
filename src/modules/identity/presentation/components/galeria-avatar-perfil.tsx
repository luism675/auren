"use client";

import { useId, useState } from "react";
import { useRouter } from "next/navigation";
import { Bookmark, Check, RefreshCw, Sparkles, Star } from "lucide-react";
import {
  AVATAR_STYLES,
  AVATAR_VARIACIONES_GALERIA,
  AvatarSvgPreview,
  serializarAvatarConfig,
  usePreferenciaAvatar,
  type AvatarStyleId,
  type PreferenciaAvatar,
} from "@/shared/presentation/layout/avatar-perfil-selector";
import { Button } from "@/shared/presentation/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/shared/presentation/ui/card";
import { Input } from "@/shared/presentation/ui/input";
import { Label } from "@/shared/presentation/ui/label";
import { toast } from "@/shared/presentation/ui/toast";
import { cn } from "@/shared/presentation/ui/utils";
import type { AvatarFavoritosDto } from "../../contracts";
import { FavoritosAvatarPanel } from "./favoritos-avatar-panel";
import { useFavoritosAvatar } from "../hooks/use-favoritos-avatar";
import { useActualizarMiPerfil } from "../hooks/use-usuarios";

export function GaleriaAvatarPerfil({
  seedBase,
  nombreCompleto,
  avatarActual,
  favoritosActuales,
}: {
  seedBase: string;
  nombreCompleto: string;
  avatarActual?: string | null;
  favoritosActuales?: AvatarFavoritosDto | null;
}) {
  const router = useRouter();
  const customSeedId = useId();
  const { pref, actualizar } = usePreferenciaAvatar(seedBase, avatarActual);
  const actualizarPerfil = useActualizarMiPerfil();
  const [lote, setLote] = useState(0);
  const [semillaPersonalizada, setSemillaPersonalizada] = useState("");
  const {
    favoritosIconos,
    favoritosLotes,
    esFavoritoIcono,
    toggleFavoritoIcono,
    esFavoritoLote,
    toggleFavoritoLote,
  } = useFavoritosAvatar(favoritosActuales);

  const estiloActivo = AVATAR_STYLES.find((s) => s.id === pref.styleId) ?? AVATAR_STYLES[0]!;

  function guardarAvatar(next: PreferenciaAvatar, mensajeExito?: string) {
    actualizar(next);
    actualizarPerfil.mutate(
      { avatar: serializarAvatarConfig(next) },
      {
        onSuccess: () => {
          if (mensajeExito) toast.success(mensajeExito);
          router.refresh();
        },
        onError: (err) => {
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
    guardarAvatar({ styleId: pref.styleId, variacion }, "Avatar actualizado en tu perfil");
  }

  function aplicarSemillaPersonalizada() {
    const limpia = semillaPersonalizada.trim();
    if (!limpia) return;
    guardarAvatar({ styleId: pref.styleId, variacion: limpia }, "Avatar personalizado guardado");
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Avatar e identidad visual</CardTitle>
        <CardDescription>
          Elige el estilo y el personaje que te representa en la barra lateral y en el panel de trabajo.
        </CardDescription>
      </CardHeader>

      <CardContent className="space-y-6">
        <div className="flex flex-col gap-4 rounded-2xl border border-border bg-surface-subtle/40 p-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-4">
            <AvatarSvgPreview
              styleId={pref.styleId}
              seed={`${seedBase}-${pref.variacion}`}
              size={80}
              className="h-20 w-20 ring-2 ring-primary/20 ring-offset-2 ring-offset-card"
            />
            <div className="min-w-0 space-y-1">
              <p className="text-sm font-semibold text-foreground">{nombreCompleto}</p>
              <p className="text-xs text-muted-foreground">
                Colección activa: <span className="font-medium text-foreground">{estiloActivo.label}</span>
              </p>
              <p className="text-xs text-muted-foreground">
                Variación: <span className="font-mono text-foreground">{pref.variacion}</span>
              </p>
            </div>
          </div>

          <div className="flex flex-col gap-2 sm:items-end">
            <div className="flex w-full flex-wrap gap-2 sm:w-auto sm:justify-end">
              <Button
                type="button"
                variant={esFavoritoLote(lote) ? "secondary" : "outline"}
                size="sm"
                onClick={() => {
                  const guardado = toggleFavoritoLote(lote);
                  toast.success(
                    guardado
                      ? `Lote #${lote + 1} guardado en favoritos`
                      : `Lote #${lote + 1} quitado de favoritos`,
                  );
                }}
                className="flex-1 sm:flex-initial"
              >
                <Bookmark
                  className={cn("h-3.5 w-3.5 shrink-0", esFavoritoLote(lote) && "fill-current")}
                  aria-hidden="true"
                />
                <span>{esFavoritoLote(lote) ? "Lote guardado" : "Guardar lote"}</span>
              </Button>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setLote((prev) => prev + 1)}
                className="flex-1 sm:flex-initial"
              >
                <RefreshCw className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>Explorar nuevo lote</span>
              </Button>
            </div>

            <div className="flex w-full items-center gap-2 sm:w-64">
              <Label htmlFor={customSeedId} className="sr-only">
                Semilla personalizada
              </Label>
              <Input
                id={customSeedId}
                type="text"
                value={semillaPersonalizada}
                onChange={(e) => setSemillaPersonalizada(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    aplicarSemillaPersonalizada();
                  }
                }}
                placeholder="Semilla propia (ej. halcon)"
                className="h-9 text-xs"
              />
              <Button
                type="button"
                variant="secondary"
                size="sm"
                onClick={aplicarSemillaPersonalizada}
                disabled={!semillaPersonalizada.trim()}
              >
                <Sparkles className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>Usar</span>
              </Button>
            </div>
          </div>
        </div>

        <div className="space-y-2.5">
          <p className="text-xs font-semibold tracking-wider text-muted-foreground uppercase">
            1. Colección de DiceBear
          </p>
          <div
            role="radiogroup"
            aria-label="Colección de avatares"
            className="grid gap-3 sm:grid-cols-3"
          >
            {AVATAR_STYLES.map((style) => {
              const activo = pref.styleId === style.id;
              return (
                <button
                  key={style.id}
                  type="button"
                  role="radio"
                  aria-checked={activo}
                  onClick={() => seleccionarEstilo(style.id)}
                  className={cn(
                    "flex cursor-pointer items-center gap-3.5 rounded-xl border p-3.5 text-left transition-all duration-150",
                    activo
                      ? "border-primary bg-primary/5 ring-2 ring-primary/20"
                      : "border-border bg-card hover:bg-surface-subtle/50",
                  )}
                >
                  <AvatarSvgPreview
                    styleId={style.id}
                    seed={`${seedBase}-${pref.variacion}`}
                    size={52}
                    className="h-13 w-13 shrink-0"
                  />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <p className="truncate text-sm font-semibold text-foreground">
                        {style.label}
                      </p>
                      {activo ? (
                        <Check className="h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
                      ) : null}
                    </div>
                    <p className="mt-0.5 text-xs leading-snug text-muted-foreground">
                      {style.descripcion}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        <div className="space-y-2.5">
          <div className="flex items-center justify-between gap-2">
            <p className="text-xs font-semibold tracking-wider text-muted-foreground uppercase">
              2. Elige un personaje ({estiloActivo.label} · Lote #{lote + 1})
            </p>
            <span className="text-xs text-muted-foreground">
              Clic para aplicar al instante
            </span>
          </div>

          <div
            role="radiogroup"
            aria-label={`Avatares disponibles de ${estiloActivo.label}`}
            className="grid grid-cols-4 gap-3 sm:grid-cols-8"
          >
            {AVATAR_VARIACIONES_GALERIA.map((baseVar) => {
              const variacion = lote === 0 ? baseVar : `${baseVar}-${lote}`;
              const seleccionado = pref.variacion === variacion;
              const favorito = esFavoritoIcono({ styleId: pref.styleId, variacion });
              return (
                <div key={variacion} className="group relative">
                  <button
                    type="button"
                    role="radio"
                    aria-checked={seleccionado}
                    aria-label={`Elegir variación ${variacion}`}
                    onClick={() => seleccionarVariacion(variacion)}
                    className={cn(
                      "flex w-full cursor-pointer flex-col items-center gap-1.5 rounded-xl border p-2.5 transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                      seleccionado
                        ? "border-primary bg-primary/10 ring-2 ring-primary"
                        : "border-border bg-card hover:border-primary/40 hover:bg-surface-subtle/60",
                    )}
                  >
                    <AvatarSvgPreview
                      styleId={pref.styleId}
                      seed={`${seedBase}-${variacion}`}
                      size={64}
                      className="h-14 w-14 transition-transform duration-150 group-hover:scale-105"
                    />
                    <span className="max-w-full truncate text-[11px] font-medium text-muted-foreground group-hover:text-foreground">
                      {baseVar}
                    </span>
                  </button>
                  <button
                    type="button"
                    aria-label={favorito ? `Quitar ${variacion} de favoritos` : `Guardar ${variacion} en favoritos`}
                    onClick={() => toggleFavoritoIcono({ styleId: pref.styleId, variacion })}
                    className={cn(
                      "absolute top-1.5 right-1.5 rounded-full p-1 transition-opacity",
                      favorito
                        ? "text-amber-500 opacity-100"
                        : "text-muted-foreground opacity-0 group-hover:opacity-100 hover:text-amber-500 focus-visible:opacity-100",
                    )}
                  >
                    <Star className={cn("h-3.5 w-3.5", favorito && "fill-current")} aria-hidden="true" />
                  </button>
                </div>
              );
            })}
          </div>
        </div>

        <FavoritosAvatarPanel
          seedBase={seedBase}
          prefActual={pref}
          loteActual={lote}
          favoritosLotes={favoritosLotes}
          favoritosIconos={favoritosIconos}
          onSeleccionarLote={setLote}
          onQuitarLote={toggleFavoritoLote}
          onAplicarIcono={(fav) => guardarAvatar(fav, "Avatar favorito aplicado")}
          onQuitarIcono={toggleFavoritoIcono}
        />
      </CardContent>
    </Card>
  );
}

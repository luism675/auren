"use client";

import { useCallback, useState } from "react";
import type { ActualizarMiPerfilInput } from "../../contracts";
import { useSesionActual } from "../hooks/use-usuarios";
import { FormularioDatosPerfil } from "../components/formulario-datos-perfil";
import { FormularioPasswordPerfil } from "../components/formulario-password-perfil";
import { GaleriaAvatarPerfil } from "../components/galeria-avatar-perfil";
import {
  getTabIdsPerfil,
  TabsPerfil,
  type SeccionPerfil,
} from "../components/tabs-perfil";
import { TarjetaIdentidadPerfil } from "../components/tarjeta-identidad-perfil";
import { ZonaEliminarMiCuenta } from "../components/zona-eliminar-cuenta";
import { ApiError } from "@/shared/presentation/api-client";
import { Card, CardContent, CardHeader } from "@/shared/presentation/ui/card";
import { EstadoError } from "@/shared/presentation/ui/estado-error";
import { Skeleton } from "@/shared/presentation/ui/skeleton";

function PerfilSkeleton() {
  return (
    <div
      className="grid items-start gap-5 lg:grid-cols-[300px_minmax(0,1fr)] 2xl:grid-cols-[320px_minmax(0,1fr)] 2xl:items-stretch"
      aria-hidden="true"
    >
      <Card className="flex flex-col overflow-hidden 2xl:h-full">
        <div className="h-16 border-b border-border/80 bg-surface-subtle/60 p-3.5" />
        <CardContent className="flex flex-1 flex-col gap-4 px-5 pt-0 pb-5">
          <div className="-mt-10 flex items-end justify-between gap-3">
            <Skeleton shape="circle" className="size-20 shrink-0 ring-4 ring-card" />
            <Skeleton shape="pill" className="h-6 w-20" />
          </div>
          <div className="flex flex-col gap-2">
            <Skeleton className="h-6 w-44" />
            <Skeleton className="h-4 w-32" />
          </div>
          <div className="flex flex-col gap-3 border-t border-border pt-3.5">
            {[0, 1, 2].map((item) => (
              <div key={item} className="flex flex-col gap-1.5">
                <Skeleton className="h-3.5 w-24" />
                <Skeleton className="h-4 w-52 max-w-full" />
              </div>
            ))}
          </div>
          <Skeleton className="h-28 w-full rounded-xl" />
        </CardContent>
      </Card>

      <Card className="flex flex-col 2xl:h-full">
        <CardHeader className="flex flex-col gap-2">
          <Skeleton className="h-5 w-48" />
          <Skeleton className="h-4 w-80 max-w-full" />
        </CardHeader>
        <CardContent className="flex flex-1 flex-col gap-5">
          <div className="grid gap-3 sm:grid-cols-3">
            {[0, 1, 2].map((item) => (
              <Skeleton key={item} className="h-18 w-full rounded-xl" />
            ))}
          </div>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4 2xl:grid-cols-8">
            {Array.from({ length: 16 }).map((_, index) => (
              <Skeleton key={index} className="h-16 w-full rounded-xl" />
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

export function PerfilPage() {
  const sesionQuery = useSesionActual();
  const usuario = sesionQuery.data?.usuario;
  const [seccion, setSeccion] = useState<SeccionPerfil>("avatar");
  const [datosBorrador, setDatosBorrador] = useState<ActualizarMiPerfilInput | null>(null);
  const [datosSinGuardar, setDatosSinGuardar] = useState(false);

  const handleBorradorChange = useCallback(
    (borrador: ActualizarMiPerfilInput | null, dirty: boolean) => {
      setDatosBorrador(borrador);
      setDatosSinGuardar(dirty);
    },
    [],
  );

  const errorMessage =
    sesionQuery.error instanceof ApiError
      ? sesionQuery.error.message
      : "No pudimos cargar tu perfil personal. Revisa tu conexión e intenta de nuevo.";

  const { tabId, panelId } = getTabIdsPerfil(seccion);

  return (
    <section className="table-scroll overscroll-contain flex w-full flex-col gap-5 pb-6 md:h-full md:overflow-y-auto md:pr-1">
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex min-w-0 flex-col gap-1">
          <h1 className="text-2xl font-semibold tracking-[-0.02em] text-foreground sm:text-[28px]">
            Mi perfil
          </h1>
          <p className="max-w-[46ch] text-sm text-muted-foreground">
            Administra tu identidad visual, tus datos de contacto y la seguridad de tu cuenta.
          </p>
        </div>

        {usuario ? (
          <div className="shrink-0">
            <TabsPerfil
              valor={seccion}
              onChange={setSeccion}
              datosSinGuardar={datosSinGuardar}
            />
          </div>
        ) : null}
      </div>

      {sesionQuery.isLoading ? (
        <PerfilSkeleton />
      ) : sesionQuery.isError || !usuario ? (
        <EstadoError
          mensaje={errorMessage}
          onReintentar={() => {
            void sesionQuery.refetch();
          }}
        />
      ) : (
        <div className="grid items-start gap-5 lg:grid-cols-[300px_minmax(0,1fr)] 2xl:grid-cols-[320px_minmax(0,1fr)] 2xl:items-stretch">
          <div className="flex flex-col lg:sticky lg:top-0 2xl:static transition-[opacity,transform] duration-240 ease-[cubic-bezier(0.23,1,0.32,1)] starting:translate-y-2 starting:opacity-0 motion-reduce:starting:translate-y-0">
            <TarjetaIdentidadPerfil
              usuario={usuario}
              seccionActiva={seccion}
              onCambiarSeccion={setSeccion}
              datosSinGuardar={datosSinGuardar}
            />
          </div>

          <div
            key={seccion}
            id={panelId}
            role="tabpanel"
            aria-labelledby={tabId}
            className="flex min-w-0 flex-col gap-5 transition-[opacity,transform] duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] starting:translate-y-1.5 starting:opacity-0 motion-reduce:starting:translate-y-0"
          >
            {seccion === "avatar" ? (
              <GaleriaAvatarPerfil
                seedBase={usuario.email}
                avatarActual={usuario.avatar}
                favoritosActuales={usuario.avatarFavoritos}
              />
            ) : null}

            {seccion === "datos" ? (
              <FormularioDatosPerfil
                key={usuario.id}
                usuario={usuario}
                borrador={datosBorrador}
                onBorradorChange={handleBorradorChange}
              />
            ) : null}

            {seccion === "seguridad" ? (
              <>
                <FormularioPasswordPerfil />
                <ZonaEliminarMiCuenta usuario={usuario} />
              </>
            ) : null}
          </div>
        </div>
      )}
    </section>
  );
}

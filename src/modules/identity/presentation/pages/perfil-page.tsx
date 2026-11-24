"use client";

import { useSesionActual } from "../hooks/use-usuarios";
import { BadgeRolUsuario } from "../components/badge-rol-usuario";
import {
  FormularioDatosPerfil,
  FormularioPasswordPerfil,
  ZonaEliminarMiCuenta,
} from "../components/formularios-perfil";
import { GaleriaAvatarPerfil } from "../components/galeria-avatar-perfil";
import { ApiError } from "@/shared/presentation/api-client";
import { Card, CardContent, CardHeader } from "@/shared/presentation/ui/card";
import { EstadoError } from "@/shared/presentation/ui/estado-error";
import { Skeleton } from "@/shared/presentation/ui/skeleton";

function PerfilSkeleton() {
  return (
    <div className="space-y-6" aria-hidden="true">
      <Card>
        <CardHeader className="space-y-2">
          <Skeleton className="h-5 w-48" />
          <Skeleton className="h-4 w-80 max-w-full" />
        </CardHeader>
        <CardContent className="space-y-5">
          <div className="flex items-center gap-4">
            <Skeleton shape="circle" className="h-20 w-20 shrink-0" />
            <div className="space-y-2">
              <Skeleton className="h-4 w-36" />
              <Skeleton className="h-3.5 w-48" />
            </div>
          </div>
          <div className="grid gap-3 sm:grid-cols-3">
            {[0, 1, 2].map((item) => (
              <Skeleton key={item} className="h-20 w-full rounded-xl" />
            ))}
          </div>
          <div className="grid grid-cols-4 gap-3 sm:grid-cols-8">
            {Array.from({ length: 16 }).map((_, index) => (
              <Skeleton key={index} className="h-24 w-full rounded-xl" />
            ))}
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="space-y-2">
          <Skeleton className="h-5 w-40" />
          <Skeleton className="h-4 w-72 max-w-full" />
        </CardHeader>
        <CardContent className="grid gap-4 sm:grid-cols-2">
          {[0, 1, 2, 3].map((item) => (
            <div key={item} className="space-y-2">
              <Skeleton className="h-4 w-28" />
              <Skeleton className="h-10 w-full" />
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}

export function PerfilPage() {
  const sesionQuery = useSesionActual();
  const usuario = sesionQuery.data?.usuario;

  const errorMessage =
    sesionQuery.error instanceof ApiError
      ? sesionQuery.error.message
      : "No pudimos cargar tu perfil personal. Revisa tu conexión e intenta de nuevo.";

  const nombreCompleto = usuario
    ? `${usuario.nombre} ${usuario.apellido}`.trim()
    : "Mi perfil";

  return (
    <section className="table-scroll w-full space-y-6 pb-6 md:h-full md:overflow-y-auto md:pr-1">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2.5">
            <h1 className="text-2xl font-semibold tracking-[-0.02em] text-foreground sm:text-[28px]">
              Mi perfil
            </h1>
            {usuario ? <BadgeRolUsuario rol={usuario.rol} /> : null}
          </div>
          <p className="mt-0.5 text-sm text-muted-foreground">
            {usuario
              ? `${nombreCompleto} · ${usuario.email}`
              : "Personaliza tu avatar, datos personales y credenciales de acceso."}
          </p>
        </div>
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
        <div className="space-y-6">
          <GaleriaAvatarPerfil
            seedBase={usuario.email}
            nombreCompleto={nombreCompleto}
            avatarActual={usuario.avatar}
            favoritosActuales={usuario.avatarFavoritos}
          />
          <FormularioDatosPerfil
            key={`${usuario.id}-${usuario.nombre}-${usuario.apellido}-${usuario.email}-${usuario.telefono ?? ""}`}
            usuario={usuario}
          />
          <FormularioPasswordPerfil />
          <ZonaEliminarMiCuenta usuario={usuario} />
        </div>
      )}
    </section>
  );
}

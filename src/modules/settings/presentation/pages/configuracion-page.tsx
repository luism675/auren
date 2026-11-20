"use client";

import { useConfiguracion } from "../hooks/use-configuracion";
import { FormularioConfiguracion } from "../components/formulario-configuracion";
import { ApiError } from "@/shared/presentation/api-client";
import { Card, CardContent, CardHeader } from "@/shared/presentation/ui/card";
import { EstadoError } from "@/shared/presentation/ui/estado-error";
import { Skeleton } from "@/shared/presentation/ui/skeleton";

function ConfiguracionSkeleton() {
  return (
    <div
      className="grid items-start gap-6 lg:grid-cols-[1fr_360px]"
      aria-hidden="true"
    >
      <div className="space-y-5">
        <Card>
          <CardHeader className="space-y-2">
            <Skeleton className="h-5 w-44" />
            <Skeleton className="h-4 w-72 max-w-full" />
          </CardHeader>
          <CardContent className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2 sm:col-span-2">
              <Skeleton className="h-4 w-36" />
              <Skeleton className="h-10 w-full" />
            </div>
            {[0, 1, 2, 3].map((item) => (
              <div key={item} className="space-y-2">
                <Skeleton className="h-4 w-28" />
                <Skeleton className="h-10 w-full" />
              </div>
            ))}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="space-y-2">
            <Skeleton className="h-5 w-48" />
            <Skeleton className="h-4 w-80 max-w-full" />
          </CardHeader>
          <CardContent className="space-y-5">
            <div className="flex items-center gap-4 rounded-xl border border-border p-4">
              <Skeleton className="h-16 w-16 shrink-0" />
              <div className="flex-1 space-y-2">
                <Skeleton className="h-9 w-36" />
                <Skeleton className="h-3.5 w-60 max-w-full" />
              </div>
            </div>
            <div className="space-y-3">
              <Skeleton className="h-4 w-28" />
              <div className="flex gap-2.5">
                {[0, 1, 2, 3, 4].map((dot) => (
                  <Skeleton key={dot} shape="circle" className="h-9 w-9" />
                ))}
              </div>
              <div className="flex gap-2.5">
                <Skeleton className="h-10 w-12" />
                <Skeleton className="h-10 w-32" />
                <Skeleton className="h-9 w-36" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="space-y-2">
            <Skeleton className="h-5 w-56" />
            <Skeleton className="h-4 w-76 max-w-full" />
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Skeleton className="h-4 w-44" />
              <Skeleton className="h-24 w-full" />
            </div>
            <div className="space-y-2">
              <Skeleton className="h-4 w-52" />
              <Skeleton className="h-10 w-40" />
            </div>
          </CardContent>
        </Card>
      </div>

      <Card className="lg:sticky lg:top-0">
        <CardHeader className="space-y-2">
          <Skeleton className="h-5 w-40" />
          <Skeleton className="h-4 w-64 max-w-full" />
        </CardHeader>
        <CardContent className="space-y-4">
          <Skeleton className="h-36 w-full" />
          <Skeleton className="h-44 w-full" />
        </CardContent>
      </Card>
    </div>
  );
}

export function ConfiguracionPage() {
  const configQuery = useConfiguracion();

  const errorMessage =
    configQuery.error instanceof ApiError
      ? configQuery.error.message
      : "No pudimos cargar la configuración de la empresa. Revisa tu conexión e intenta de nuevo.";

  return (
    <section className="table-scroll w-full space-y-6 pb-6 md:h-full md:overflow-y-auto md:pr-1">
      <div className="min-w-0">
        <h1 className="text-2xl font-semibold tracking-[-0.02em] text-foreground sm:text-[28px]">
          Configuración de la empresa
        </h1>
        <p className="mt-0.5 text-sm text-muted-foreground">
          Personaliza los datos legales, la marca visual y la vigencia del portal del cliente.
        </p>
      </div>

      {configQuery.isLoading ? (
        <ConfiguracionSkeleton />
      ) : configQuery.isError || !configQuery.data ? (
        <EstadoError
          mensaje={errorMessage}
          onReintentar={() => {
            void configQuery.refetch();
          }}
        />
      ) : (
        <FormularioConfiguracion
          key={configQuery.data.updatedAt}
          configuracion={configQuery.data}
        />
      )}
    </section>
  );
}

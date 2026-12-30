"use client";

import { Building2, Palette, ShieldCheck } from "lucide-react";
import { useConfiguracion } from "../hooks/use-configuracion";
import { BarraGuardado } from "../components/barra-guardado";
import {
  ConfiguracionProvider,
  useConfiguracionForm,
  type SeccionConfiguracion,
} from "../components/configuracion-provider";
import { ConfiguracionSkeleton } from "../components/configuracion-skeleton";
import { SeccionEmpresa } from "../components/seccion-empresa";
import { SeccionLegal } from "../components/seccion-legal";
import { SeccionMarca } from "../components/seccion-marca";
import { Tabs } from "../components/ui-tabs";
import { VistaPreviaMarca } from "../components/vista-previa-marca";
import { ApiError } from "@/shared/presentation/api-client";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/shared/presentation/ui/card";
import { EstadoError } from "@/shared/presentation/ui/estado-error";

const SECCION_INFO: Record<
  SeccionConfiguracion,
  { titulo: string; descripcion: string }
> = {
  empresa: {
    titulo: "Identidad legal y contacto",
    descripcion: "Datos fiscales y canales visibles en tus certificados y portal del cliente.",
  },
  marca: {
    titulo: "Logotipo y color institucional",
    descripcion: "Personaliza la apariencia pública de tu empresa y el acento del panel.",
  },
  legal: {
    titulo: "Portal y datos legales",
    descripcion: "Vigencia de enlaces, política de privacidad y canales de Hábeas Data.",
  },
};

function ConfiguracionWorkspace() {
  const {
    state: { activeTab, tabConError },
    actions: { setActiveTab, submitForm },
  } = useConfiguracionForm();

  const metaActiva = SECCION_INFO[activeTab];

  return (
    <Tabs.Root value={activeTab} onValueChange={setActiveTab}>
      <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_380px] xl:grid-cols-[minmax(0,1fr)_400px]">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            submitForm();
          }}
          noValidate
          className="min-w-0"
        >
          <Card className="flex flex-col">
            <CardHeader className="gap-4 border-b border-border pb-4">
              <Tabs.List label="Secciones de configuración" className="w-full sm:w-fit">
                <Tabs.Trigger value="empresa">
                  <Building2 className="size-4 shrink-0" aria-hidden="true" />
                  <span>Identidad</span>
                  {tabConError.empresa ? (
                    <span
                      className="size-2 shrink-0 rounded-full bg-destructive"
                      aria-label="Tiene errores de validación"
                    />
                  ) : null}
                </Tabs.Trigger>

                <Tabs.Trigger value="marca">
                  <Palette className="size-4 shrink-0" aria-hidden="true" />
                  <span>Marca visual</span>
                  {tabConError.marca ? (
                    <span
                      className="size-2 shrink-0 rounded-full bg-destructive"
                      aria-label="Tiene errores de validación"
                    />
                  ) : null}
                </Tabs.Trigger>

                <Tabs.Trigger value="legal">
                  <ShieldCheck className="size-4 shrink-0" aria-hidden="true" />
                  <span>Portal y datos legales</span>
                  {tabConError.legal ? (
                    <span
                      className="size-2 shrink-0 rounded-full bg-destructive"
                      aria-label="Tiene errores de validación"
                    />
                  ) : null}
                </Tabs.Trigger>
              </Tabs.List>

              <div className="flex flex-col gap-1">
                <CardTitle>{metaActiva.titulo}</CardTitle>
                <CardDescription>{metaActiva.descripcion}</CardDescription>
              </div>
            </CardHeader>

            <CardContent className="pt-5">
              <Tabs.Content value="empresa">
                <SeccionEmpresa />
              </Tabs.Content>

              <Tabs.Content value="marca">
                <SeccionMarca />
              </Tabs.Content>

              <Tabs.Content value="legal">
                <SeccionLegal />
              </Tabs.Content>
            </CardContent>

            <BarraGuardado />
          </Card>
        </form>

        <div className="min-w-0">
          <VistaPreviaMarca />
        </div>
      </div>
    </Tabs.Root>
  );
}

export function ConfiguracionPage() {
  const configQuery = useConfiguracion();
  const configuracion = configQuery.data;
  const errorMessage =
    configQuery.error instanceof ApiError
      ? configQuery.error.message
      : "No pudimos cargar la configuración de la empresa. Revisa tu conexión e intenta de nuevo.";

  return (
    <section className="table-scroll overscroll-contain flex w-full max-w-6xl flex-col gap-5 pb-16 md:h-full md:overflow-y-auto md:pr-1">
      <header className="flex min-w-0 flex-col gap-1">
        <h1 className="text-2xl font-semibold tracking-[-0.02em] text-foreground sm:text-[28px]">
          Configuración de la empresa
        </h1>
        <p className="max-w-[62ch] text-sm text-muted-foreground">
          Personaliza los datos legales, la marca visual y la vigencia del portal del cliente.
        </p>
      </header>

      {configQuery.isLoading ? (
        <ConfiguracionSkeleton />
      ) : configQuery.isError || !configuracion ? (
        <EstadoError
          mensaje={errorMessage}
          onReintentar={() => void configQuery.refetch()}
        />
      ) : (
        <ConfiguracionProvider
          key={configuracion.updatedAt}
          configuracion={configuracion}
        >
          <ConfiguracionWorkspace />
        </ConfiguracionProvider>
      )}
    </section>
  );
}

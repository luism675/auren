"use client";

import { useState } from "react";
import { Building2, Palette, ShieldCheck } from "lucide-react";
import type {
  ActualizarConfiguracionInput,
  ConfiguracionEmpresaDto,
} from "../../contracts";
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
import {
  BREAK_UI_FIXTURES,
  type BreakUiDataset,
} from "../dev/break-ui-fixtures";
import { BreakUiToggle, useBreakUiDataset } from "../dev/break-ui-toggle";
import { ApiError } from "@/shared/presentation/api-client";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/shared/presentation/ui/card";
import { EstadoError } from "@/shared/presentation/ui/estado-error";

const IS_DEV = process.env.NODE_ENV === "development";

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
  const [devDataset, setDevDataset] = useBreakUiDataset();
  const [fixtureOverrides, setFixtureOverrides] = useState<
    Partial<Record<Exclude<BreakUiDataset, "demo" | "loading" | "error">, ConfiguracionEmpresaDto>>
  >({});

  const datasetActivo: BreakUiDataset = IS_DEV ? devDataset : "demo";
  const isFixtureLoading = datasetActivo === "loading" || (datasetActivo === "demo" && configQuery.isLoading);
  const isFixtureError =
    datasetActivo === "error" || (datasetActivo === "demo" && (configQuery.isError || !configQuery.data));

  const configuracion: ConfiguracionEmpresaDto | undefined =
    datasetActivo === "demo"
      ? configQuery.data
      : datasetActivo === "loading" || datasetActivo === "error"
        ? undefined
        : (fixtureOverrides[datasetActivo] ?? BREAK_UI_FIXTURES[datasetActivo]);

  const errorMessage =
    datasetActivo === "error"
      ? "No pudimos guardar ni sincronizar la configuración con el servidor. Revisa tu conexión e intenta de nuevo."
      : configQuery.error instanceof ApiError
        ? configQuery.error.message
        : "No pudimos cargar la configuración de la empresa. Revisa tu conexión e intenta de nuevo.";

  const esFixtureEditable =
    datasetActivo === "worst" || datasetActivo === "empty" || datasetActivo === "media";

  async function guardarFixture(values: ActualizarConfiguracionInput): Promise<ConfiguracionEmpresaDto> {
    if (!esFixtureEditable || !configuracion) return configuracion as ConfiguracionEmpresaDto;
    const next: ConfiguracionEmpresaDto = {
      ...configuracion,
      nombre: values.nombre.trim(),
      nit: values.nit.trim() || null,
      telefono: values.telefono.replace(/\D/g, "") || null,
      correo: values.correo.trim() || null,
      direccion: values.direccion.trim() || null,
      colorPrimario: values.colorPrimario.trim().toUpperCase(),
      diasVigenciaPortal: values.diasVigenciaPortal,
      politicaDatosUrl: values.politicaDatosUrl.trim() || null,
      correoHabeasData: values.correoHabeasData.trim() || null,
      avisoTratamientoDatos: values.avisoTratamientoDatos.trim() || null,
      updatedAt: new Date().toISOString(),
    };
    setFixtureOverrides((prev) => ({ ...prev, [datasetActivo]: next }));
    return next;
  }

  async function subirLogoFixture(dataUrl: string): Promise<ConfiguracionEmpresaDto> {
    if (!esFixtureEditable || !configuracion) return configuracion as ConfiguracionEmpresaDto;
    const next: ConfiguracionEmpresaDto = {
      ...configuracion,
      logoRuta: dataUrl.trim() || null,
      updatedAt: new Date().toISOString(),
    };
    setFixtureOverrides((prev) => ({ ...prev, [datasetActivo]: next }));
    return next;
  }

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

      {isFixtureLoading ? (
        <ConfiguracionSkeleton />
      ) : isFixtureError || !configuracion ? (
        <EstadoError
          mensaje={errorMessage}
          onReintentar={() => {
            if (datasetActivo === "error") setDevDataset("demo");
            else void configQuery.refetch();
          }}
        />
      ) : (
        <ConfiguracionProvider
          key={`${datasetActivo}:${configuracion.updatedAt}`}
          configuracion={configuracion}
          onGuardarOverride={esFixtureEditable ? guardarFixture : undefined}
          onSubirLogoOverride={esFixtureEditable ? subirLogoFixture : undefined}
        >
          <ConfiguracionWorkspace />
        </ConfiguracionProvider>
      )}

      <BreakUiToggle value={devDataset} onChange={setDevDataset} />
    </section>
  );
}

"use client";

import { useState, type ReactNode } from "react";
import { Clock, ExternalLink, FileCheck2, ShieldCheck } from "lucide-react";
import {
  formatearVigenciaDias,
  truncarUrlMedio,
  urlExternaSegura,
} from "../lib/marca-utils";
import { useConfiguracionForm } from "./configuracion-provider";
import { Separator } from "./ui-primitivos";
import { ToggleGroup, ToggleGroupItem } from "./ui-tabs";
import { LogoMarcaPreview, TextoExpandible } from "./vista-previa-comun";
import { Badge } from "@/shared/presentation/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/shared/presentation/ui/card";

type ModoPreview = "portal" | "certificado";

function VistaPreviaPortal() {
  const {
    state: { configuracion, valores, contrasteMarca },
  } = useConfiguracionForm();

  const { fondo: colorActivo, texto: textoContraste } = contrasteMarca;
  const nombreVisible = valores.nombre.trim() || "Tu empresa de fumigación";
  const nitVisible = valores.nit.trim();
  const vigenciaVisible = formatearVigenciaDias(valores.diasVigenciaPortal);
  const avisoVisible =
    valores.avisoTratamientoDatos.trim() ||
    "Sin aviso de tratamiento de datos configurado.";
  const habeasVisible = valores.correoHabeasData.trim() || "Pendiente por configurar";
  const politicaUrl = urlExternaSegura(valores.politicaDatosUrl);

  return (
    <div className="flex flex-col gap-3">
      <div
        className="flex flex-col gap-2.5 rounded-xl border p-3.5 transition-[background-color,border-color] duration-200 ease-[cubic-bezier(0.23,1,0.32,1)]"
        style={{
          backgroundColor: `${colorActivo}10`,
          borderColor: `${colorActivo}35`,
        }}
      >
        <div className="flex items-start gap-3">
          <div className="flex size-12 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-border/70 bg-card">
            <LogoMarcaPreview
              key={configuracion.logoRuta ?? "sin-logo"}
              logoRuta={configuracion.logoRuta}
              nombreVisible={nombreVisible}
              colorActivo={colorActivo}
              textoContraste={textoContraste}
            />
          </div>

          <div className="flex min-w-0 flex-1 flex-col items-start gap-1">
            <p
              dir="auto"
              title={nombreVisible}
              className="line-clamp-2 w-full text-sm leading-snug font-semibold text-foreground wrap-anywhere"
            >
              {nombreVisible}
            </p>
            <div className="flex min-w-0 flex-wrap items-center gap-1.5">
              <Badge variant="neutral" className="bg-card/90">
                <ShieldCheck className="size-3 shrink-0" aria-hidden="true" />
                <span>Portal del cliente</span>
              </Badge>
              {nitVisible ? (
                <span className="font-mono text-[11px] text-muted-foreground tabular-nums wrap-anywhere">
                  {nitVisible}
                </span>
              ) : null}
            </div>
          </div>
        </div>

        <p className="text-xs leading-relaxed text-muted-foreground">
          Consulte su próxima visita, descargue certificados sanitarios y solicite nuevos
          servicios.
        </p>

        <div
          aria-hidden="true"
          className="inline-flex h-9 w-full items-center justify-center rounded-xl px-4 text-xs font-medium shadow-xs select-none transition-[background-color,color] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)]"
          style={{ backgroundColor: colorActivo, color: textoContraste }}
        >
          Solicitar servicio
        </div>
      </div>

      <div className="flex items-center gap-2 rounded-xl border border-border/80 bg-surface-subtle/40 px-3.5 py-2 text-xs text-muted-foreground">
        <Clock className="size-3.5 shrink-0 text-primary" aria-hidden="true" />
        <span className="min-w-0">
          Vigencia del enlace:{" "}
          <span className="font-medium text-foreground tabular-nums">{vigenciaVisible}</span>
        </span>
      </div>

      <div className="flex flex-col gap-2 rounded-xl border border-border bg-surface-subtle/30 p-3.5 text-xs">
        <p className="font-semibold text-foreground">Pie de privacidad (Ley 1581)</p>
        <TextoExpandible
          key={avisoVisible}
          texto={avisoVisible}
          umbral={150}
          clampClass="line-clamp-3"
        />
        <Separator />
        <dl className="flex flex-col gap-2">
          <div className="flex min-w-0 flex-col gap-0.5">
            <dt className="text-[11px] text-muted-foreground">Hábeas Data</dt>
            <dd className="min-w-0 font-medium text-foreground wrap-anywhere">
              {habeasVisible}
            </dd>
          </div>
          <div className="flex min-w-0 flex-col gap-0.5">
            <dt className="text-[11px] text-muted-foreground">Política pública</dt>
            <dd className="min-w-0">
              {politicaUrl ? (
                <span
                  title={politicaUrl}
                  className="inline-flex min-w-0 items-center gap-1 font-medium text-primary wrap-anywhere"
                >
                  <span>{truncarUrlMedio(politicaUrl, 36)}</span>
                  <ExternalLink className="size-3 shrink-0" aria-hidden="true" />
                </span>
              ) : (
                <span className="text-muted-foreground">Sin enlace público</span>
              )}
            </dd>
          </div>
        </dl>
      </div>
    </div>
  );
}

function VistaPreviaCertificado() {
  const {
    state: { configuracion, valores, contrasteMarca },
  } = useConfiguracionForm();

  const { fondo: colorActivo, texto: textoContraste } = contrasteMarca;
  const nombreVisible = valores.nombre.trim() || "Tu empresa de fumigación";
  const nitVisible = valores.nit.trim();
  const datosContacto = [
    { etiqueta: "Dirección", valor: valores.direccion.trim(), dirAuto: true, tabular: false },
    { etiqueta: "Teléfono", valor: valores.telefono.trim(), dirAuto: false, tabular: true },
    { etiqueta: "Correo", valor: valores.correo.trim(), dirAuto: false, tabular: false },
  ].filter((item) => item.valor.length > 0);

  return (
    <div className="flex flex-col gap-3 rounded-xl border border-border bg-surface-subtle/35 p-3.5">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-1.5 text-xs font-semibold text-foreground">
          <FileCheck2 className="size-3.5 shrink-0 text-primary" aria-hidden="true" />
          <span>Membrete de certificado</span>
        </div>
        <span className="rounded-md border border-border bg-card px-2 py-0.5 font-mono text-[11px] font-medium text-foreground tabular-nums">
          CERT-7K2M
        </span>
      </div>

      <span
        className="h-1 w-full rounded-full transition-colors duration-200"
        style={{ backgroundColor: colorActivo }}
        aria-hidden="true"
      />

      <div className="flex items-start gap-3">
        <div className="flex size-10 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-border bg-card">
          <LogoMarcaPreview
            key={`cert-${configuracion.logoRuta ?? "sin-logo"}`}
            logoRuta={configuracion.logoRuta}
            nombreVisible={nombreVisible}
            colorActivo={colorActivo}
            textoContraste={textoContraste}
          />
        </div>
        <div className="flex min-w-0 flex-1 flex-col gap-0.5 text-xs">
          <p dir="auto" className="font-semibold text-foreground wrap-anywhere">
            {nombreVisible}
          </p>
          {nitVisible ? (
            <p className="text-muted-foreground tabular-nums wrap-anywhere">
              NIT: <span className="text-foreground/90">{nitVisible}</span>
            </p>
          ) : null}
        </div>
      </div>

      {datosContacto.length > 0 ? (
        <dl className="flex flex-col gap-1 text-xs text-muted-foreground">
          {datosContacto.map((dato) => (
            <div key={dato.etiqueta} className="flex min-w-0 flex-wrap gap-x-1.5">
              <dt className="shrink-0">{dato.etiqueta}:</dt>
              <dd
                dir={dato.dirAuto ? "auto" : undefined}
                className={
                  dato.tabular
                    ? "min-w-0 text-foreground/90 tabular-nums wrap-anywhere"
                    : "min-w-0 text-foreground/90 wrap-anywhere"
                }
              >
                {dato.valor}
              </dd>
            </div>
          ))}
        </dl>
      ) : !nitVisible ? (
        <p className="text-xs text-muted-foreground">Sin datos de contacto registrados.</p>
      ) : null}
    </div>
  );
}

function VistaPreviaFrame({ children }: { children: ReactNode }) {
  return <Card className="lg:sticky lg:top-0">{children}</Card>;
}

export function VistaPreviaMarca() {
  const [modo, setModo] = useState<ModoPreview>("portal");

  return (
    <VistaPreviaFrame>
      <CardHeader className="gap-2.5 p-5 pb-3 sm:p-5 sm:pb-3">
        <div className="flex flex-col gap-1">
          <CardTitle>Vista previa en vivo</CardTitle>
          <CardDescription>
            Refleja cómo ven tus clientes la marca, vigencia y avisos legales.
          </CardDescription>
        </div>

        <ToggleGroup
          value={modo}
          onValueChange={setModo}
          label="Superficie de vista previa"
          className="w-full"
        >
          <ToggleGroupItem value="portal" className="flex-1">
            Portal del cliente
          </ToggleGroupItem>
          <ToggleGroupItem value="certificado" className="flex-1">
            Certificado PDF
          </ToggleGroupItem>
        </ToggleGroup>
      </CardHeader>

      <CardContent>
        {modo === "portal" ? <VistaPreviaPortal /> : <VistaPreviaCertificado />}
      </CardContent>
    </VistaPreviaFrame>
  );
}

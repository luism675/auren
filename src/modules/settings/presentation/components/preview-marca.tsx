"use client";

import { Clock, ShieldCheck } from "lucide-react";
import { Badge } from "@/shared/presentation/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/shared/presentation/ui/card";

export interface PreviewMarcaProps {
  nombre: string;
  nit: string;
  telefono: string;
  direccion: string;
  logoRuta: string | null;
  colorPrimario: string;
  textoCertificado: string;
  diasVigenciaPortal: number;
  politicaDatosUrl: string;
  correoHabeasData: string;
  avisoTratamientoDatos: string;
}

const HEX_COLOR_REGEX = /^#[0-9A-Fa-f]{6}$/;
const COLOR_DEFAULT = "#0F3D2E";

function obtenerIniciales(nombre: string): string {
  const palabras = nombre.trim().split(/\s+/).filter(Boolean);
  if (palabras.length === 0) return "AU";
  const primera = palabras[0]?.[0] ?? "";
  const segunda = palabras[1]?.[0] ?? palabras[0]?.[1] ?? "";
  return `${primera}${segunda}`.toUpperCase() || "AU";
}

function esColorClaro(hex: string): boolean {
  const r = Number.parseInt(hex.slice(1, 3), 16) / 255;
  const g = Number.parseInt(hex.slice(3, 5), 16) / 255;
  const b = Number.parseInt(hex.slice(5, 7), 16) / 255;
  const luminancia = 0.2126 * r + 0.7152 * g + 0.0722 * b;
  return luminancia > 0.62;
}

export function PreviewMarca({
  nombre,
  nit,
  telefono,
  direccion,
  logoRuta,
  colorPrimario,
  textoCertificado,
  diasVigenciaPortal,
  politicaDatosUrl,
  correoHabeasData,
  avisoTratamientoDatos,
}: PreviewMarcaProps) {
  const colorActivo = HEX_COLOR_REGEX.test(colorPrimario.trim())
    ? colorPrimario.trim()
    : COLOR_DEFAULT;
  const textoContraste = esColorClaro(colorActivo) ? "#111A16" : "#FFFFFF";
  const nombreVisible = nombre.trim() || "Tu empresa de fumigación";
  const nitVisible = nit.trim() || "Por definir";
  const telefonoVisible = telefono.trim() || "Por definir";
  const direccionVisible = direccion.trim() || "Por definir";
  const textoCertificadoVisible =
    textoCertificado.trim() ||
    "Aquí aparecerá la leyenda legal y sanitaria al pie de cada certificado emitido.";
  const vigenciaVisible =
    Number.isFinite(diasVigenciaPortal) && diasVigenciaPortal >= 1
      ? Math.round(diasVigenciaPortal)
      : 1;

  return (
    <Card className="lg:sticky lg:top-0">
      <CardHeader>
        <CardTitle>Vista previa de marca</CardTitle>
        <CardDescription>
          Así verán tus clientes tu identidad en el portal y los certificados.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div
          className="rounded-xl border p-4 transition-[background-color,border-color] duration-200 ease-[cubic-bezier(0.23,1,0.32,1)]"
          style={{
            backgroundColor: `${colorActivo}10`,
            borderColor: `${colorActivo}35`,
          }}
        >
          <div className="flex items-start gap-3">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-border/70 bg-card">
              {logoRuta ? (
                <>
                  {/* eslint-disable-next-line @next/next/no-img-element -- Las URLs data: en base64 no pueden optimizarse estáticamente con next/image */}
                  <img
                    src={logoRuta}
                    alt={`Logotipo de ${nombreVisible}`}
                    className="h-full w-full object-contain p-1"
                  />
                </>
              ) : (
                <span
                  className="flex h-full w-full items-center justify-center text-sm font-semibold tracking-tight"
                  style={{ backgroundColor: colorActivo, color: textoContraste }}
                  aria-hidden="true"
                >
                  {obtenerIniciales(nombreVisible)}
                </span>
              )}
            </div>

            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-semibold text-foreground">{nombreVisible}</p>
              <Badge variant="neutral" className="mt-1 bg-card/90">
                <ShieldCheck className="h-3 w-3 shrink-0" aria-hidden="true" />
                <span>Portal del cliente</span>
              </Badge>
            </div>
          </div>

          <p className="mt-3 text-xs leading-relaxed text-muted-foreground">
            Consulte su próxima visita, descargue certificados sanitarios y solicite nuevos servicios.
          </p>

          <button
            type="button"
            tabIndex={-1}
            aria-hidden="true"
            className="pointer-events-none mt-3 inline-flex h-9 w-full items-center justify-center rounded-xl px-4 text-xs font-medium shadow-xs transition-[background-color,color] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)]"
            style={{ backgroundColor: colorActivo, color: textoContraste }}
          >
            Solicitar servicio
          </button>
        </div>

        <div className="space-y-3 rounded-xl border border-border bg-surface-subtle/45 p-4">
          <div className="flex items-center justify-between gap-2">
            <p className="text-xs font-medium text-muted-foreground">
              Pie de certificado sanitario
            </p>
            <span
              className="h-1 w-8 rounded-full"
              style={{ backgroundColor: colorActivo }}
              aria-hidden="true"
            />
          </div>

          <div className="space-y-0.5 text-xs">
            <p className="font-semibold text-foreground break-words">{nombreVisible}</p>
            <p className="text-muted-foreground">
              NIT: <span className="text-foreground/90">{nitVisible}</span>
            </p>
            <p className="text-muted-foreground break-words">
              Dirección: <span className="text-foreground/90">{direccionVisible}</span>
            </p>
            <p className="text-muted-foreground">
              Teléfono: <span className="text-foreground/90 tabular-nums">{telefonoVisible}</span>
            </p>
          </div>

          <p className="border-t border-border/70 pt-2.5 text-xs leading-relaxed text-muted-foreground break-words">
            {textoCertificadoVisible}
          </p>

          <div className="flex items-center gap-2 rounded-lg border border-border/80 bg-card px-3 py-2 text-xs text-muted-foreground">
            <Clock className="h-3.5 w-3.5 shrink-0 text-primary" aria-hidden="true" />
            <span>
              Vigencia del enlace del portal:{" "}
              <span className="font-medium text-foreground tabular-nums">
                {vigenciaVisible} {vigenciaVisible === 1 ? "día" : "días"}
              </span>
            </span>
          </div>
        </div>

        <div className="space-y-2 rounded-xl border border-border bg-surface-subtle/35 p-4 text-xs">
          <p className="font-medium text-muted-foreground">Pie de privacidad (Ley 1581)</p>
          <p className="leading-relaxed text-muted-foreground break-words">
            {avisoTratamientoDatos.trim() || "Sin aviso de tratamiento de datos configurado."}
          </p>
          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border/70 pt-2">
            <span className="text-muted-foreground break-all">
              Hábeas Data:{" "}
              <span className="font-medium text-foreground">
                {correoHabeasData.trim() || "Pendiente por configurar"}
              </span>
            </span>
            <span className="font-medium text-primary">
              {politicaDatosUrl.trim() ? "Política enlazada" : "Sin enlace público"}
            </span>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

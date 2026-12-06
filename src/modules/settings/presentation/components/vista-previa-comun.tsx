"use client";

import { useState } from "react";
import { ChevronDown, ChevronUp } from "lucide-react";
import { obtenerIniciales } from "../lib/marca-utils";
import { cn } from "@/shared/presentation/ui/utils";

export function LogoMarcaPreview({
  logoRuta,
  nombreVisible,
  colorActivo,
  textoContraste,
}: {
  logoRuta: string | null;
  nombreVisible: string;
  colorActivo: string;
  textoContraste: string;
}) {
  const [fallo, setFallo] = useState(false);

  if (logoRuta && !fallo) {
    return (
      /* eslint-disable-next-line @next/next/no-img-element -- Las URLs data: en base64 no pueden optimizarse estáticamente con next/image */
      <img
        src={logoRuta}
        alt={`Logotipo de ${nombreVisible}`}
        onError={() => setFallo(true)}
        className="size-full object-contain p-1"
      />
    );
  }

  return (
    <span
      className="flex size-full items-center justify-center text-sm font-semibold tracking-tight"
      style={{ backgroundColor: colorActivo, color: textoContraste }}
      aria-hidden="true"
    >
      {obtenerIniciales(nombreVisible)}
    </span>
  );
}

export function TextoExpandible({
  texto,
  umbral,
  clampClass,
  className,
}: {
  texto: string;
  umbral: number;
  clampClass: string;
  className?: string;
}) {
  const [expandido, setExpandido] = useState(false);
  const esLargo = texto.length > umbral;

  return (
    <div className="flex flex-col items-start gap-1.5">
      <p
        dir="auto"
        className={cn(
          "w-full text-xs leading-relaxed text-muted-foreground wrap-anywhere",
          esLargo && !expandido ? clampClass : "",
          className,
        )}
      >
        {texto}
      </p>
      {esLargo ? (
        <button
          type="button"
          onClick={() => setExpandido((prev) => !prev)}
          className="inline-flex cursor-pointer items-center gap-1 rounded-md text-[11px] font-medium text-primary underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          {expandido ? (
            <>
              <ChevronUp className="size-3 shrink-0" aria-hidden="true" />
              <span>Contraer texto</span>
            </>
          ) : (
            <>
              <ChevronDown className="size-3 shrink-0" aria-hidden="true" />
              <span>Ver texto completo</span>
            </>
          )}
        </button>
      ) : null}
    </div>
  );
}

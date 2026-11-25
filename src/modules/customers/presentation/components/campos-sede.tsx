"use client";

import { useMemo, useState } from "react";
import { ChevronDown, ChevronUp } from "lucide-react";
import { Controller, useFormContext, useWatch } from "react-hook-form";
import { TIPOS_LUGAR } from "../../contracts";
import { normalizarClaveTexto } from "../../domain/colombia-locations";
import { useClientes } from "../hooks/use-clientes";
import { Input } from "@/shared/presentation/ui/input";
import { Select } from "@/shared/presentation/ui/select";
import { Textarea } from "@/shared/presentation/ui/textarea";
import { Campo, CampoInput, describedBy } from "./campo-formulario";
import { SelectorBarrio } from "./selector-barrio";
import { SelectorMunicipio } from "./selector-municipio";

type SedeExtraFieldName = "linkMaps" | "contactoNombre" | "contactoTelefono";

const EXTRA_FIELDS: readonly {
  name: SedeExtraFieldName;
  idSuffix: string;
  label: string;
  placeholder: string;
  type?: "url" | "tel";
  fullWidth?: boolean;
}[] = [
  {
    name: "linkMaps",
    idSuffix: "link-maps",
    label: "Enlace de Google Maps (opcional)",
    placeholder: "https://maps.google.com/...",
    type: "url",
    fullWidth: true,
  },
  {
    name: "contactoNombre",
    idSuffix: "contacto-nombre",
    label: "Persona de contacto en sitio",
    placeholder: "Ej. Martha Lucía Pérez",
  },
  {
    name: "contactoTelefono",
    idSuffix: "contacto-telefono",
    label: "Teléfono de contacto",
    placeholder: "Ej. 300 514 8899",
    type: "tel",
  },
];

function parseAreaOpcional(raw: string): number | null {
  const limpio = raw.trim();
  if (!limpio) return null;
  const numero = Number(limpio);
  return Number.isFinite(numero) ? numero : null;
}

interface CamposSedeProps {
  /** Ruta RHF de la sede, p. ej. "sedeInicial" o "sedes.0". */
  prefijo: string;
  /** Base para los ids HTML, p. ej. "sede" o "sede-0". */
  idBase: string;
  /** Oculta campos secundarios opcionales tras un desplegable (para creación rápida). */
  compacto?: boolean;
}

/** Campos de una sede dentro de un FormProvider; reutilizable para sede inicial y lista de sedes. */
export function CamposSede({ prefijo, idBase, compacto = false }: CamposSedeProps) {
  const { register, control, setValue, getFieldState, formState } = useFormContext();
  const { data: clientesData } = useClientes({});
  const [verOpcionales, setVerOpcionales] = useState(false);
  const municipioRaw = useWatch({ control, name: `${prefijo}.municipio` });
  const municipioActual = typeof municipioRaw === "string" ? municipioRaw : "";

  const barriosExistentes = useMemo(() => {
    const claveMun = normalizarClaveTexto(municipioActual);
    if (!claveMun) return [];
    const encontrados: string[] = [];
    for (const cliente of clientesData?.items ?? []) {
      for (const sede of cliente.sedes) {
        if (sede.barrio && normalizarClaveTexto(sede.municipio) === claveMun) {
          encontrados.push(sede.barrio);
        }
      }
    }
    return encontrados;
  }, [clientesData, municipioActual]);

  const error = (campo: string) => getFieldState(`${prefijo}.${campo}`, formState).error?.message;
  const tipoError = error("tipoLugar");
  const areaError = error("areaM2");
  const municipioError = error("municipio");
  const barrioError = error("barrio");
  const notasError = error("notas");

  const tieneErrorOculto = Boolean(
    error("nombre") ||
      barrioError ||
      error("linkMaps") ||
      error("contactoNombre") ||
      error("contactoTelefono") ||
      notasError,
  );
  const mostrarOpcionales = !compacto || verOpcionales || tieneErrorOculto;

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
      {!compacto ? (
        <CampoInput
          id={`${idBase}-nombre`}
          label="Nombre de la sede"
          placeholder="Ej. Sede principal"
          error={error("nombre")}
          {...register(`${prefijo}.nombre`)}
        />
      ) : null}

      <CampoInput
        id={`${idBase}-direccion`}
        label="Dirección"
        placeholder="Ej. Circular 74 # 39B-18"
        containerClassName="sm:col-span-2"
        error={error("direccion")}
        {...register(`${prefijo}.direccion`)}
      />

      <Campo id={`${idBase}-municipio`} label="Municipio o ciudad" error={municipioError}>
        <SelectorMunicipio
          id={`${idBase}-municipio`}
          name={`${prefijo}.municipio`}
          error={municipioError}
          onMunicipioCambio={(_mun, barrioSugerido) =>
            setValue(`${prefijo}.barrio`, barrioSugerido ?? "", { shouldDirty: true })
          }
        />
      </Campo>

      <Campo id={`${idBase}-tipo-lugar`} label="Tipo de lugar" error={tipoError}>
        <Select
          id={`${idBase}-tipo-lugar`}
          aria-invalid={Boolean(tipoError)}
          aria-describedby={describedBy(`${idBase}-tipo-lugar`, Boolean(tipoError))}
          {...register(`${prefijo}.tipoLugar`)}
        >
          {TIPOS_LUGAR.map((lugar) => (
            <option key={lugar} value={lugar}>
              {lugar}
            </option>
          ))}
        </Select>
      </Campo>

      <Campo
        id={`${idBase}-area-m2`}
        label="Área aproximada (m²)"
        hint="Opcional. Ayuda a sugerir la cotización por m² al agendar."
        error={areaError}
      >
        <Controller
          name={`${prefijo}.areaM2`}
          control={control}
          render={({ field }) => (
            <Input
              id={`${idBase}-area-m2`}
              type="number"
              min={1}
              step={1}
              inputMode="numeric"
              placeholder="Ej. 120"
              className="tabular-nums"
              aria-invalid={Boolean(areaError)}
              aria-describedby={describedBy(`${idBase}-area-m2`, Boolean(areaError), true)}
              name={field.name}
              ref={field.ref}
              onBlur={field.onBlur}
              value={field.value === null || field.value === undefined ? "" : String(field.value)}
              onChange={(event) => field.onChange(parseAreaOpcional(event.target.value))}
            />
          )}
        />
      </Campo>

      {compacto ? (
        <div className="flex items-end sm:col-span-2">
          <button
            type="button"
            aria-expanded={mostrarOpcionales}
            onClick={() => setVerOpcionales((prev) => !prev)}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg py-1 text-xs font-medium text-primary transition-colors hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            {mostrarOpcionales ? (
              <ChevronUp className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            ) : (
              <ChevronDown className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            )}
            <span>
              {mostrarOpcionales
                ? "Ocultar detalles adicionales de la sede"
                : "Más detalles de la sede (nombre, barrio, Maps, contacto)"}
            </span>
          </button>
        </div>
      ) : null}

      {mostrarOpcionales ? (
        <>
          {compacto ? (
            <CampoInput
              id={`${idBase}-nombre`}
              label="Nombre de la sede"
              placeholder="Ej. Sede principal"
              error={error("nombre")}
              {...register(`${prefijo}.nombre`)}
            />
          ) : null}
          <Campo id={`${idBase}-barrio`} label="Barrio o corregimiento" error={barrioError}>
            <SelectorBarrio
              id={`${idBase}-barrio`}
              name={`${prefijo}.barrio`}
              municipio={municipioActual}
              barriosExistentes={barriosExistentes}
              error={barrioError}
            />
          </Campo>
          {EXTRA_FIELDS.map((field) => (
            <CampoInput
              key={field.name}
              id={`${idBase}-${field.idSuffix}`}
              type={field.type}
              inputMode={field.type === "tel" ? "tel" : undefined}
              label={field.label}
              placeholder={field.placeholder}
              containerClassName={field.fullWidth ? "sm:col-span-2" : undefined}
              error={error(field.name)}
              {...register(`${prefijo}.${field.name}`)}
            />
          ))}
          <Campo
            id={`${idBase}-notas`}
            label="Indicaciones de acceso (horarios, portería, mascotas)"
            error={notasError}
            className="sm:col-span-2"
          >
            <Textarea
              id={`${idBase}-notas`}
              rows={3}
              placeholder="Ej. Anunciarse en portería, hay mascotas en casa."
              aria-invalid={Boolean(notasError)}
              aria-describedby={describedBy(`${idBase}-notas`, Boolean(notasError))}
              {...register(`${prefijo}.notas`)}
            />
          </Campo>
        </>
      ) : null}
    </div>
  );
}

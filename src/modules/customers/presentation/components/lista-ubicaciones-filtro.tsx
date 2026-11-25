"use client";

import { Check } from "lucide-react";
import type { UbicacionBarrioConteo, UbicacionMunicipioConteo } from "../../contracts";
import { normalizarClaveTexto } from "../../domain/colombia-locations";
import { cn } from "@/shared/presentation/ui/utils";

export interface FiltroUbicacionValor {
  municipio?: string;
  barrio?: string;
}

export interface OpcionFiltro {
  key: string;
  tipo: "todas" | "municipio" | "barrio";
  etiqueta: string;
  detalle?: string;
  conteo?: number;
  municipio?: string;
  barrio?: string;
  seleccionado: boolean;
}

function coincide(texto: string, q: string, qSinEspacios: string): boolean {
  const clave = normalizarClaveTexto(texto);
  return (
    clave.includes(q) ||
    (qSinEspacios.length >= 4 && clave.replace(/\s+/g, "").includes(qSinEspacios))
  );
}

export function construirOpcionesFiltro({
  valor,
  busqueda,
  municipios,
  barrios,
}: {
  valor: FiltroUbicacionValor;
  busqueda: string;
  municipios: readonly UbicacionMunicipioConteo[];
  barrios: readonly UbicacionBarrioConteo[];
}) {
  const activo = Boolean(valor.municipio || valor.barrio);
  const q = normalizarClaveTexto(busqueda);
  const qSinEspacios = q.replace(/\s+/g, "");
  const claveMunSel = normalizarClaveTexto(valor.municipio ?? "");
  const claveBarSel = normalizarClaveTexto(valor.barrio ?? "");

  const municipiosFiltrados = q
    ? municipios.filter((m) => coincide(m.nombre, q, qSinEspacios))
    : municipios;
  const barriosBase =
    !q && claveMunSel
      ? barrios.filter((b) => normalizarClaveTexto(b.municipio) === claveMunSel)
      : barrios;
  const barriosFiltrados = q
    ? barriosBase.filter(
        (b) => coincide(b.nombre, q, qSinEspacios) || coincide(b.municipio, q, qSinEspacios),
      )
    : barriosBase;

  const opcionesTodas: OpcionFiltro[] =
    activo && !q
      ? [{ key: "todas", tipo: "todas", etiqueta: "Todas las ubicaciones", seleccionado: false }]
      : [];

  const opcionesMun: OpcionFiltro[] = municipiosFiltrados.map((m) => ({
    key: `mun-${m.nombre}`,
    tipo: "municipio",
    etiqueta: m.nombre,
    conteo: m.clientes,
    municipio: m.nombre,
    seleccionado: !valor.barrio && claveMunSel === normalizarClaveTexto(m.nombre),
  }));

  const opcionesBar: OpcionFiltro[] = barriosFiltrados.map((b) => ({
    key: `bar-${b.municipio}-${b.nombre}`,
    tipo: "barrio",
    etiqueta: b.nombre,
    detalle: b.municipio,
    conteo: b.clientes,
    municipio: b.municipio,
    barrio: b.nombre,
    seleccionado:
      claveBarSel === normalizarClaveTexto(b.nombre) &&
      claveMunSel === normalizarClaveTexto(b.municipio),
  }));

  return {
    q,
    opcionesTodas,
    opcionesMun,
    opcionesBar,
    todas: [...opcionesTodas, ...opcionesMun, ...opcionesBar],
  };
}

export function GrupoOpciones({
  titulo,
  items,
  offset,
  activoIdx,
  onHover,
  onSelect,
}: {
  titulo: string;
  items: readonly OpcionFiltro[];
  offset: number;
  activoIdx: number;
  onHover: (idx: number) => void;
  onSelect: (opcion: OpcionFiltro) => void;
}) {
  if (items.length === 0) return null;
  return (
    <div className="space-y-0.5">
      <p className="px-2.5 pt-1.5 text-[10px] font-semibold tracking-wider text-muted-foreground uppercase">
        {titulo}
      </p>
      {items.map((op, i) => {
        const idx = offset + i;
        return (
          <button
            key={op.key}
            type="button"
            role="option"
            aria-selected={op.seleccionado}
            onMouseEnter={() => onHover(idx)}
            onClick={() => onSelect(op)}
            className={cn(
              "flex w-full cursor-pointer items-center justify-between gap-2 rounded-xl px-3 py-1.5 text-left text-xs transition-colors",
              idx === activoIdx ? "bg-surface-subtle" : "hover:bg-surface-subtle/60",
              op.seleccionado && "font-medium text-primary",
            )}
          >
            <span className="min-w-0 truncate">
              <span className="text-foreground">{op.etiqueta}</span>
              {op.detalle ? <span className="text-muted-foreground"> · {op.detalle}</span> : null}
            </span>
            <span className="flex shrink-0 items-center gap-1.5">
              <span className="text-[11px] text-muted-foreground tabular-nums">{op.conteo}</span>
              {op.seleccionado ? <Check className="h-3.5 w-3.5 text-primary" /> : null}
            </span>
          </button>
        );
      })}
    </div>
  );
}

"use client";

import { useState } from "react";
import { Check, Pencil, Power } from "lucide-react";
import type { ServicioDto } from "../../contracts";
import {
  construirReglasOperativas,
  textoRefuerzo,
} from "../lib/formato-servicios";
import { formatRangoM2 } from "@/shared/presentation/format";
import { Badge } from "@/shared/presentation/ui/badge";
import { cn } from "@/shared/presentation/ui/utils";
import { useCatalogo } from "./catalogo-provider";
import { EstadoServicioBadge } from "./celdas-servicio";
import { FormularioEditarServicio } from "./formulario-editar-servicio";
import { Sheet } from "./sheet-servicio";
import { ActionButton, Separator } from "./ui-primitivos-servicios";

function VistaDetalleServicio({
  servicio,
  esAdmin,
}: {
  servicio: ServicioDto;
  esAdmin: boolean;
}) {
  const {
    actions: { cambiarModoSheet, cerrarSheet, solicitarCambioEstado },
  } = useCatalogo();

  const tarifaTexto = formatRangoM2(servicio.precioMinM2, servicio.precioMaxM2);
  const refuerzoTexto = textoRefuerzo(servicio.frecuenciaRefuerzoDias);
  const tieneTarifa = servicio.precioMinM2 !== null || servicio.precioMaxM2 !== null;
  const reglasOperativas = construirReglasOperativas(servicio);

  return (
    <>
      <Sheet.Header>
        <div className="flex flex-wrap items-center gap-1.5">
          <EstadoServicioBadge activo={servicio.activo} />
        </div>
        <Sheet.Title>
          <span dir="auto">{servicio.nombre}</span>
        </Sheet.Title>
        <Sheet.Description>
          {servicio.activo
            ? "Disponible al agendar nuevas citas."
            : "Oculto para nuevas citas; conserva su historial."}
        </Sheet.Description>
      </Sheet.Header>

      <Sheet.Body className="flex flex-col gap-5">
        <dl className="grid grid-cols-1 gap-x-6 gap-y-4 border-b border-border pb-4 sm:grid-cols-2">
          <div className="flex min-w-0 flex-col gap-1">
            <dt className="text-xs font-medium text-muted-foreground">Tarifa por m²</dt>
            <dd
              className={cn(
                "text-sm font-semibold tabular-nums",
                tieneTarifa ? "text-foreground" : "text-muted-foreground",
              )}
            >
              {tarifaTexto}
            </dd>
          </div>

          <div className="flex min-w-0 flex-col gap-1">
            <dt className="text-xs font-medium text-muted-foreground">Refuerzo sugerido</dt>
            <dd className="text-sm font-semibold text-foreground tabular-nums">
              {refuerzoTexto}
            </dd>
          </div>
        </dl>

        <section aria-label="Descripción del tratamiento" className="flex flex-col gap-2">
          <h3 className="text-sm font-semibold text-foreground">Descripción del tratamiento</h3>
          <p
            dir="auto"
            className={cn(
              "max-w-[65ch] text-sm leading-relaxed wrap-anywhere",
              servicio.descripcion ? "text-foreground/90" : "text-muted-foreground",
            )}
          >
            {servicio.descripcion ??
              (esAdmin
                ? "Sin descripción registrada. Edita este servicio para detallar el alcance, plagas objetivo o recomendaciones previas."
                : "Sin descripción registrada para este servicio.")}
          </p>
        </section>

        <Separator />

        <section aria-label="Comportamiento operativo" className="flex flex-col gap-3">
          <h3 className="text-sm font-semibold text-foreground">Comportamiento operativo</h3>
          <ul className="flex flex-col gap-2">
            {reglasOperativas.map((regla) => (
              <li
                key={regla}
                className="flex items-start gap-2 text-xs leading-relaxed text-foreground"
              >
                <Check className="mt-0.5 size-3.5 shrink-0 text-primary" aria-hidden="true" />
                <span>{regla}</span>
              </li>
            ))}
          </ul>
        </section>
      </Sheet.Body>

      <Sheet.Footer className={esAdmin ? "sm:justify-between" : undefined}>
        {esAdmin ? (
          <ActionButton
            type="button"
            variant="outline"
            size="sm"
            onClick={() => solicitarCambioEstado(servicio)}
            className={cn(
              servicio.activo
                ? "text-destructive hover:bg-destructive-soft/50"
                : "text-success hover:bg-success-soft/50",
            )}
          >
            <Power data-icon="inline-start" aria-hidden="true" />
            <span>{servicio.activo ? "Desactivar" : "Reactivar"}</span>
          </ActionButton>
        ) : null}

        <div className="flex flex-col-reverse gap-2 sm:flex-row sm:items-center">
          <ActionButton
            type="button"
            variant="outline"
            size="sm"
            onClick={cerrarSheet}
            className="w-full sm:w-auto"
          >
            Cerrar
          </ActionButton>
          {esAdmin ? (
            <ActionButton
              type="button"
              variant="primary"
              size="sm"
              onClick={() => cambiarModoSheet("edit")}
              className="w-full sm:w-auto"
            >
              <Pencil data-icon="inline-start" aria-hidden="true" />
              <span>Editar</span>
            </ActionButton>
          ) : null}
        </div>
      </Sheet.Footer>
    </>
  );
}

function VistaEditarServicio({
  servicio,
  onPendingChange,
}: {
  servicio: ServicioDto;
  onPendingChange: (pending: boolean) => void;
}) {
  const {
    actions: { cambiarModoSheet },
  } = useCatalogo();

  return (
    <>
      <Sheet.Header>
        <div className="flex flex-wrap items-center gap-1.5">
          <Badge variant="info">Editando</Badge>
          <EstadoServicioBadge activo={servicio.activo} />
        </div>
        <Sheet.Title>
          <span dir="auto">Editar {servicio.nombre}</span>
        </Sheet.Title>
        <Sheet.Description>
          Actualiza tarifas por m², frecuencia de refuerzo o requisitos del servicio.
        </Sheet.Description>
      </Sheet.Header>

      <FormularioEditarServicio
        key={servicio.id}
        servicio={servicio}
        onCancelar={() => cambiarModoSheet("view")}
        onGuardado={() => cambiarModoSheet("view")}
        onPendingChange={onPendingChange}
      />
    </>
  );
}

export function DetalleServicioSheet({ esAdmin }: { esAdmin: boolean }) {
  const {
    state: { selectedServicio, sheetMode },
    actions: { cerrarSheet },
    meta: { hayOverlaySuperior },
  } = useCatalogo();
  const [mutating, setMutating] = useState(false);

  return (
    <Sheet.Root
      open={selectedServicio !== null}
      onClose={cerrarSheet}
      escapeDisabled={hayOverlaySuperior}
      closeDisabled={mutating}
    >
      {selectedServicio ? (
        esAdmin && sheetMode === "edit" ? (
          <VistaEditarServicio
            key={`${selectedServicio.id}:edit`}
            servicio={selectedServicio}
            onPendingChange={setMutating}
          />
        ) : (
          <VistaDetalleServicio
            key={`${selectedServicio.id}:view`}
            servicio={selectedServicio}
            esAdmin={esAdmin}
          />
        )
      ) : null}
    </Sheet.Root>
  );
}

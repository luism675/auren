"use client";

import { useState } from "react";
import Link from "next/link";
import { Calendar, ExternalLink, Pencil } from "lucide-react";
import { formatFechaHora } from "@/shared/presentation/format";
import { buttonVariants } from "@/shared/presentation/ui/button";
import { cn } from "@/shared/presentation/ui/utils";
import { AccionesEstadoCita } from "./acciones-estado-cita";
import { BadgeEstadoOrden, BadgeSolicitadaPorCliente } from "./badge-estado-orden";
import { useCitas } from "./citas-provider";
import { FormularioEditarCita } from "./formulario-editar-cita";
import { GaleriaEvidenciasCita } from "./galeria-evidencias-cita";
import { ResumenCobroCita } from "./resumen-cobro-cita";
import { ResumenDetalleCita } from "./resumen-detalle-cita";
import {
  Sheet,
  SheetBody,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from "./sheet-cita";
import { ActionButton, Separator } from "./ui-primitivos-citas";

export function DetalleCitaSheet() {
  const {
    state: { citaSeleccionada },
    actions: { cerrarDetalle },
  } = useCitas();

  const [mode, setMode] = useState<"view" | "edit">("view");
  const [prevCitaId, setPrevCitaId] = useState<string | null>(
    citaSeleccionada?.id ?? null,
  );

  const actualId = citaSeleccionada?.id ?? null;
  if (actualId !== prevCitaId) {
    setPrevCitaId(actualId);
    setMode("view");
  }

  function handleCerrar() {
    setMode("view");
    cerrarDetalle();
  }

  const citaAbierta =
    citaSeleccionada !== null &&
    citaSeleccionada.estado !== "COMPLETADA" &&
    citaSeleccionada.estado !== "CANCELADA";

  const mostrarCobro =
    citaSeleccionada !== null &&
    (citaSeleccionada.estado === "COMPLETADA" ||
      citaSeleccionada.estadoPago !== "PENDIENTE");

  return (
    <Sheet
      open={Boolean(citaSeleccionada)}
      onOpenChange={(open) => {
        if (!open) handleCerrar();
      }}
    >
      {citaSeleccionada ? (
        <SheetContent onClose={handleCerrar}>
          <SheetHeader>
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-mono text-xs font-semibold text-muted-foreground">
                #{citaSeleccionada.numero}
              </span>
              <BadgeEstadoOrden estado={citaSeleccionada.estado} />
              <BadgeSolicitadaPorCliente orden={citaSeleccionada} />
              {mode === "edit" ? (
                <span className="text-xs font-medium text-primary">
                  Editando cita
                </span>
              ) : null}
            </div>
            <SheetTitle dir="auto" className="wrap-anywhere">
              {citaSeleccionada.cliente.nombre}
            </SheetTitle>
            <SheetDescription className="inline-flex items-center gap-1.5">
              <Calendar className="size-3.5 shrink-0" aria-hidden="true" />
              <span>{formatFechaHora(citaSeleccionada.fechaProgramada)}</span>
            </SheetDescription>
          </SheetHeader>

          {mode === "edit" && citaAbierta ? (
            <FormularioEditarCita
              key={citaSeleccionada.id}
              orden={citaSeleccionada}
              onCancel={() => setMode("view")}
              onSuccess={() => setMode("view")}
            />
          ) : (
            <>
              <SheetBody className="space-y-5">
                <AccionesEstadoCita
                  key={`${citaSeleccionada.id}-${citaSeleccionada.estado}`}
                  orden={citaSeleccionada}
                  onIrAEditar={citaAbierta ? () => setMode("edit") : undefined}
                />

                <ResumenDetalleCita orden={citaSeleccionada} />

                <Separator />
                <GaleriaEvidenciasCita
                  key={citaSeleccionada.id}
                  ordenId={citaSeleccionada.id}
                  puedeEliminar={citaSeleccionada.estado !== "CANCELADA"}
                />

                {mostrarCobro ? (
                  <>
                    <Separator />
                    <ResumenCobroCita orden={citaSeleccionada} />
                  </>
                ) : null}
              </SheetBody>

              <SheetFooter>
                <div className="flex flex-wrap items-center gap-2">
                  <Link
                    href={`/clientes?cliente=${encodeURIComponent(citaSeleccionada.cliente.id)}`}
                    className={cn(
                      buttonVariants({ variant: "outline", size: "sm" }),
                      "gap-1.5 [&_svg]:size-3.5 [&_svg]:shrink-0",
                    )}
                  >
                    <span>Ver cliente</span>
                    <ExternalLink aria-hidden="true" />
                  </Link>

                  {citaAbierta ? (
                    <ActionButton
                      type="button"
                      variant="secondary"
                      size="sm"
                      onClick={() => setMode("edit")}
                    >
                      <Pencil aria-hidden="true" />
                      <span>Editar cita / pago</span>
                    </ActionButton>
                  ) : null}
                </div>

                <ActionButton
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={handleCerrar}
                >
                  Cerrar
                </ActionButton>
              </SheetFooter>
            </>
          )}
        </SheetContent>
      ) : null}
    </Sheet>
  );
}

"use client";

import { CheckCircle2 } from "lucide-react";
import { formatFechaHora } from "@/shared/presentation/format";
import {
  CalificacionValoracion,
  ContactoWhatsAppRetencion,
  SeguimientoValoracion,
} from "./celdas-retencion";
import { useRetencion } from "./retencion-provider";
import { Sheet } from "./sheet-retencion";
import { ActionButton, Separator, Spinner } from "./ui-primitivos-retencion";

export function DetalleValoracionSheet() {
  const {
    state: { selectedValoracion, atendiendoId },
    actions: { cerrarValoracion, atenderValoracion },
  } = useRetencion();

  const guardando =
    selectedValoracion !== null && atendiendoId === selectedValoracion.id;

  return (
    <Sheet.Root
      open={selectedValoracion !== null}
      onClose={cerrarValoracion}
      closeDisabled={guardando}
    >
      {selectedValoracion ? (
        <>
          <Sheet.Header>
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-mono text-xs font-medium text-muted-foreground">
                Orden #{selectedValoracion.ordenNumero}
              </span>
              <SeguimientoValoracion atendidaEn={selectedValoracion.atendidaEn} />
            </div>
            <Sheet.Title>
              <span dir="auto">{selectedValoracion.clienteNombre}</span>
            </Sheet.Title>
            <Sheet.Description>
              <span dir="auto">{selectedValoracion.servicioNombre}</span>
            </Sheet.Description>
          </Sheet.Header>

          <Sheet.Body className="flex flex-col gap-5">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border pb-4">
              <CalificacionValoracion
                conforme={selectedValoracion.conforme}
                puntaje={selectedValoracion.puntaje}
              />
              <time
                dateTime={selectedValoracion.createdAt}
                className="text-xs text-muted-foreground tabular-nums"
              >
                Recibida el {formatFechaHora(selectedValoracion.createdAt)}
              </time>
            </div>

            <dl className="grid grid-cols-1 gap-x-6 gap-y-3 sm:grid-cols-2">
              <div className="flex min-w-0 flex-col gap-1">
                <dt className="text-xs font-medium text-muted-foreground">Teléfono / WhatsApp</dt>
                <dd>
                  <ContactoWhatsAppRetencion
                    nombre={selectedValoracion.clienteNombre}
                    telefono={selectedValoracion.clienteTelefono}
                  />
                </dd>
              </div>

              <div className="flex min-w-0 flex-col gap-1">
                <dt className="text-xs font-medium text-muted-foreground">Operario asignado</dt>
                <dd dir="auto" className="text-sm font-medium text-foreground">
                  {selectedValoracion.tecnicoNombre ?? "Sin técnico registrado"}
                </dd>
              </div>

              {selectedValoracion.atendidaEn ? (
                <div className="flex min-w-0 flex-col gap-1 sm:col-span-2">
                  <dt className="text-xs font-medium text-muted-foreground">Atendida el</dt>
                  <dd className="text-sm font-medium text-foreground tabular-nums">
                    <time dateTime={selectedValoracion.atendidaEn}>
                      {formatFechaHora(selectedValoracion.atendidaEn)}
                    </time>
                  </dd>
                </div>
              ) : null}
            </dl>

            <Separator />

            <section aria-label="Comentario del cliente" className="flex flex-col gap-2">
              <h3 className="text-sm font-semibold text-foreground">Comentario del cliente</h3>
              <p
                dir="auto"
                className="max-w-[65ch] text-sm leading-relaxed text-foreground wrap-anywhere"
              >
                {selectedValoracion.comentario ?? "El cliente no dejó comentarios adicionales."}
              </p>
            </section>
          </Sheet.Body>

          <Sheet.Footer>
            <ActionButton
              type="button"
              variant="outline"
              disabled={guardando}
              onClick={cerrarValoracion}
              className="w-full sm:w-auto"
            >
              Cerrar
            </ActionButton>
            {selectedValoracion.atendidaEn === null ? (
              <ActionButton
                type="button"
                variant="primary"
                disabled={guardando}
                onClick={() => {
                  void atenderValoracion(selectedValoracion);
                }}
                className="w-full sm:w-auto"
              >
                {guardando ? (
                  <Spinner data-icon="inline-start" />
                ) : (
                  <CheckCircle2 data-icon="inline-start" aria-hidden="true" />
                )}
                <span>{guardando ? "Guardando..." : "Marcar como atendida"}</span>
              </ActionButton>
            ) : null}
          </Sheet.Footer>
        </>
      ) : null}
    </Sheet.Root>
  );
}

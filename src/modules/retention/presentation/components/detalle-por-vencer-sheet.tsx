"use client";

import Link from "next/link";
import { CalendarPlus, ShieldAlert } from "lucide-react";
import { formatFecha } from "@/shared/presentation/format";
import { buttonVariants } from "@/shared/presentation/ui/button";
import { cn } from "@/shared/presentation/ui/utils";
import { BadgeUrgenciaPorVencer, ContactoWhatsAppRetencion } from "./celdas-retencion";
import { useRetencion } from "./retencion-provider";
import { Sheet } from "./sheet-retencion";
import {
  ActionButton,
  Alert,
  AlertDescription,
  AlertTitle,
} from "./ui-primitivos-retencion";

export function DetallePorVencerSheet() {
  const {
    state: { selectedPorVencer },
    actions: { cerrarPorVencer },
  } = useRetencion();

  return (
    <Sheet.Root open={selectedPorVencer !== null} onClose={cerrarPorVencer}>
      {selectedPorVencer ? (
        <>
          <Sheet.Header>
            <div className="flex flex-wrap items-center gap-2">
              <BadgeUrgenciaPorVencer diasRestantes={selectedPorVencer.diasRestantes} />
              <span className="font-mono text-xs font-medium text-muted-foreground">
                Orden #{selectedPorVencer.ordenNumero}
              </span>
            </div>
            <Sheet.Title>
              <span dir="auto">{selectedPorVencer.clienteNombre}</span>
            </Sheet.Title>
            <Sheet.Description>
              <span dir="auto">{selectedPorVencer.servicioNombre}</span>
            </Sheet.Description>
          </Sheet.Header>

          <Sheet.Body className="flex flex-col gap-5">
            {!selectedPorVencer.aceptaContacto ? (
              <Alert variant="warning">
                <ShieldAlert aria-hidden="true" />
                <AlertTitle>Sin autorización comercial (Ley 1581)</AlertTitle>
                <AlertDescription>
                  Este cliente no ha autorizado mensajes comerciales. Coordina primero su consentimiento antes de enviar recordatorios proactivos.
                </AlertDescription>
              </Alert>
            ) : null}

            <dl className="grid grid-cols-1 gap-x-6 gap-y-4 sm:grid-cols-2">
              <div className="flex min-w-0 flex-col gap-1 sm:col-span-2">
                <dt className="text-xs font-medium text-muted-foreground">
                  Contacto / WhatsApp
                </dt>
                <dd>
                  <ContactoWhatsAppRetencion
                    nombre={selectedPorVencer.clienteNombre}
                    telefono={selectedPorVencer.clienteTelefono}
                    aceptaContacto={selectedPorVencer.aceptaContacto}
                    conMensajeRefuerzo
                  />
                </dd>
              </div>

              <div className="flex min-w-0 flex-col gap-1 sm:col-span-2">
                <dt className="text-xs font-medium text-muted-foreground">Sede y municipio</dt>
                <dd dir="auto" className="text-sm font-medium text-foreground wrap-anywhere">
                  {selectedPorVencer.sedeDireccion}
                  <span className="block text-xs text-muted-foreground">
                    {selectedPorVencer.municipio}
                  </span>
                </dd>
              </div>

              <div className="flex min-w-0 flex-col gap-1">
                <dt className="text-xs font-medium text-muted-foreground">Última visita</dt>
                <dd className="text-sm font-semibold text-foreground tabular-nums">
                  <time dateTime={selectedPorVencer.ultimaVisita}>
                    {formatFecha(selectedPorVencer.ultimaVisita)}
                  </time>
                </dd>
              </div>

              <div className="flex min-w-0 flex-col gap-1">
                <dt className="text-xs font-medium text-muted-foreground">Próximo refuerzo</dt>
                <dd className="text-sm font-semibold text-foreground tabular-nums">
                  <time dateTime={selectedPorVencer.proximaVisita}>
                    {formatFecha(selectedPorVencer.proximaVisita)}
                  </time>
                </dd>
              </div>
            </dl>
          </Sheet.Body>

          <Sheet.Footer>
            <ActionButton
              type="button"
              variant="outline"
              onClick={cerrarPorVencer}
              className="w-full sm:w-auto"
            >
              Cerrar
            </ActionButton>
            <Link
              href={`/citas/nueva?refuerzoDe=${encodeURIComponent(selectedPorVencer.ordenId)}`}
              className={cn(buttonVariants({ variant: "primary" }), "w-full sm:w-auto")}
            >
              <CalendarPlus className="size-4 shrink-0" aria-hidden="true" />
              <span>Agendar refuerzo</span>
            </Link>
          </Sheet.Footer>
        </>
      ) : null}
    </Sheet.Root>
  );
}

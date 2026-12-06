"use client";

import { useState } from "react";
import { Check, Copy, ExternalLink, Link2, MessageCircle, Plus, ShieldOff } from "lucide-react";
import type { GenerarEnlacePortalDto, PortalEnlaceDto } from "../../contracts";
import {
  useEnlacesPortalCliente,
  useGenerarEnlacePortal,
  useRevocarEnlacePortal,
} from "../hooks/use-portal";
import { ApiError } from "@/shared/presentation/api-client";
import {
  formatFecha,
  formatFechaHora,
  normalizarTelefono,
  whatsappUrl,
} from "@/shared/presentation/format";
import { Badge } from "@/shared/presentation/ui/badge";
import { Button } from "@/shared/presentation/ui/button";
import { Dialog } from "@/shared/presentation/ui/dialog";
import { EstadoError } from "@/shared/presentation/ui/estado-error";
import { Skeleton } from "@/shared/presentation/ui/skeleton";
import { toast } from "@/shared/presentation/ui/toast";

export interface AccionEnlacePortalProps {
  clienteId: string;
  clienteNombre: string;
  telefono?: string | null;
}

function estadoBadge(enlace: PortalEnlaceDto): {
  label: string;
  variant: "success" | "destructive" | "neutral";
} {
  if (enlace.activo) return { label: "Activo", variant: "success" };
  if (enlace.revocadoEn) return { label: "Revocado", variant: "destructive" };
  return { label: "Expirado", variant: "neutral" };
}

export function AccionEnlacePortal({
  clienteId,
  clienteNombre,
  telefono,
}: AccionEnlacePortalProps) {
  const [open, setOpen] = useState(false);
  const [generado, setGenerado] = useState<GenerarEnlacePortalDto | null>(null);
  const [copiado, setCopiado] = useState(false);

  const enlacesQuery = useEnlacesPortalCliente(clienteId, open);
  const generar = useGenerarEnlacePortal(clienteId);
  const revocar = useRevocarEnlacePortal(clienteId);

  const telefonoValido = normalizarTelefono(telefono ?? "").length >= 7;

  function handleClose() {
    setOpen(false);
    setGenerado(null);
    setCopiado(false);
  }

  async function handleGenerar() {
    try {
      const res = await generar.mutateAsync();
      setGenerado(res);
      setCopiado(false);
      toast.success("Enlace del portal generado");
    } catch (error) {
      const msg =
        error instanceof ApiError
          ? error.message
          : "No pudimos generar el enlace del portal.";
      toast.error(msg);
    }
  }

  async function handleCopiar() {
    if (!generado) return;
    try {
      await navigator.clipboard.writeText(generado.url);
      setCopiado(true);
      toast.success("Enlace copiado al portapapeles");
    } catch {
      toast.error("No pudimos copiar el enlace. Cópialo manualmente.");
    }
  }

  async function handleRevocar(tokenId: string) {
    try {
      await revocar.mutateAsync(tokenId);
      if (generado?.enlace.id === tokenId) {
        setGenerado(null);
      }
      toast.success("Enlace revocado");
    } catch (error) {
      const msg =
        error instanceof ApiError
          ? error.message
          : "No pudimos revocar el enlace.";
      toast.error(msg);
    }
  }

  const mensajeWhatsapp = generado
    ? `Hola ${clienteNombre}, aquí puedes consultar tu próxima visita e historial de servicios: ${generado.url}`
    : "";
  const urlWhatsapp =
    telefonoValido && telefono && generado
      ? `${whatsappUrl(telefono)}?text=${encodeURIComponent(mensajeWhatsapp)}`
      : null;

  return (
    <>
      <Button
        type="button"
        variant="outline"
        size="sm"
        onClick={() => setOpen(true)}
      >
        <Link2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
        <span>Portal</span>
      </Button>

      <Dialog
        open={open}
        onClose={handleClose}
        size="md"
        title={`Portal de ${clienteNombre}`}
        description="Genera un enlace privado para que el cliente consulte sus visitas, historial de servicios y solicite nuevos servicios."
      >
        <div className="space-y-5">
          <div className="flex flex-col gap-3 rounded-xl border border-border bg-surface-subtle/40 p-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="space-y-0.5 text-sm">
              <p className="font-medium text-foreground">Nuevo enlace de acceso</p>
              <p className="text-xs text-muted-foreground">
                Por seguridad, el enlace completo solo se muestra al momento de crearlo.
              </p>
            </div>
            <Button
              type="button"
              onClick={() => void handleGenerar()}
              disabled={generar.isPending}
              className="shrink-0"
            >
              <Plus className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{generar.isPending ? "Generando..." : "Generar enlace"}</span>
            </Button>
          </div>

          {generado ? (
            <div className="space-y-3 rounded-xl border border-primary/25 bg-primary/5 p-4">
              <div className="flex items-center justify-between gap-2">
                <p className="text-xs font-medium text-foreground">
                  Enlace listo para compartir
                </p>
                <span className="text-xs text-muted-foreground">
                  Vence el {formatFecha(generado.enlace.expiraEn)}
                </span>
              </div>
              <p className="break-all rounded-lg border border-border bg-card px-3 py-2 font-mono text-xs text-foreground">
                {generado.url}
              </p>
              <div className="flex flex-wrap gap-2">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => void handleCopiar()}
                >
                  {copiado ? (
                    <Check className="h-3.5 w-3.5 text-success" aria-hidden="true" />
                  ) : (
                    <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                  )}
                  <span>{copiado ? "Copiado" : "Copiar enlace"}</span>
                </Button>
                <a
                  href={`/portal/${encodeURIComponent(generado.token)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex h-9 items-center justify-center gap-1.5 rounded-xl border border-input bg-card px-3 text-xs font-medium text-foreground transition-colors hover:bg-surface-subtle"
                >
                  <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Abrir portal</span>
                </a>
                {urlWhatsapp ? (
                  <a
                    href={urlWhatsapp}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex h-9 items-center justify-center gap-1.5 rounded-xl border border-input bg-card px-3 text-xs font-medium text-foreground transition-colors hover:bg-surface-subtle"
                  >
                    <MessageCircle className="h-3.5 w-3.5 text-success" aria-hidden="true" />
                    <span>Enviar por WhatsApp</span>
                  </a>
                ) : null}
              </div>
            </div>
          ) : null}

          <div className="space-y-2.5">
            <h3 className="text-sm font-semibold text-foreground">
              Historial reciente de enlaces
            </h3>

            {enlacesQuery.isLoading ? (
              <div className="space-y-2">
                <Skeleton className="h-14 w-full" />
                <Skeleton className="h-14 w-full" />
              </div>
            ) : enlacesQuery.isError ? (
              <EstadoError
                mensaje="No pudimos cargar los enlaces del cliente."
                onReintentar={() => void enlacesQuery.refetch()}
              />
            ) : !enlacesQuery.data || enlacesQuery.data.length === 0 ? (
              <p className="rounded-xl border border-dashed border-border px-4 py-6 text-center text-sm text-muted-foreground">
                Este cliente aún no tiene enlaces generados.
              </p>
            ) : (
              <ul className="space-y-2">
                {enlacesQuery.data.slice(0, 8).map((enlace) => {
                  const badge = estadoBadge(enlace);
                  return (
                    <li
                      key={enlace.id}
                      className="flex flex-col gap-2 rounded-xl border border-border bg-card px-3.5 py-3 sm:flex-row sm:items-center sm:justify-between"
                    >
                      <div className="min-w-0 space-y-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <Badge variant={badge.variant} dot>
                            {badge.label}
                          </Badge>
                          <span className="text-xs text-muted-foreground tabular-nums">
                            Vence: {formatFecha(enlace.expiraEn)}
                          </span>
                        </div>
                        <p className="text-xs text-muted-foreground tabular-nums">
                          Último uso:{" "}
                          {enlace.ultimoUsoEn
                            ? formatFechaHora(enlace.ultimoUsoEn)
                            : "Sin uso"}
                        </p>
                      </div>
                      {enlace.activo ? (
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          disabled={revocar.isPending}
                          onClick={() => void handleRevocar(enlace.id)}
                          className="shrink-0 text-destructive hover:text-destructive"
                        >
                          <ShieldOff className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Revocar</span>
                        </Button>
                      ) : null}
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        </div>
      </Dialog>
    </>
  );
}

"use client";

import { X } from "lucide-react";
import type { MovimientoCajaDto } from "../../contracts";
import { ApiError } from "@/shared/presentation/api-client";
import { toast } from "@/shared/presentation/ui/toast";
import { useEliminarFacturaFoto } from "../hooks/use-cobros";

export function FacturaFotoExistente({ movimiento }: { movimiento: MovimientoCajaDto }) {
  const eliminarFoto = useEliminarFacturaFoto();
  const comprobantes =
    movimiento.comprobantes.length > 0
      ? movimiento.comprobantes
      : movimiento.facturaRuta
        ? [{ id: "legacy", ruta: movimiento.facturaRuta, createdAt: "" }]
        : [];

  if (comprobantes.length === 0) return null;

  async function manejarEliminar(comprobanteId: string) {
    try {
      await eliminarFoto.mutateAsync({
        id: movimiento.cobroId ?? movimiento.id,
        comprobanteId,
      });
      toast.success("Comprobante eliminado");
    } catch (error) {
      toast.error(
        error instanceof ApiError
          ? error.message
          : "No pudimos eliminar el comprobante. Intenta de nuevo.",
      );
    }
  }

  return (
    <div className="flex flex-col gap-2">
      <p className="text-xs font-medium text-muted-foreground">
        Comprobantes adjuntos ({comprobantes.length})
      </p>
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
        {comprobantes.map((comp, idx) => (
          <div
            key={comp.id}
            className="relative overflow-hidden rounded-lg border border-border bg-muted/20"
          >
            <a
              href={comp.ruta}
              target="_blank"
              rel="noopener noreferrer"
              className="block aspect-square overflow-hidden"
            >
              {/* eslint-disable-next-line @next/next/no-img-element -- Las rutas dinámicas de uploads y Supabase no usan next/image */}
              <img
                src={comp.ruta}
                alt={`Comprobante ${idx + 1} orden ${movimiento.ordenNumero}`}
                className="h-full w-full object-cover transition-transform hover:scale-105"
              />
            </a>
            {comp.id !== "legacy" ? (
              <button
                type="button"
                disabled={eliminarFoto.isPending}
                onClick={() => {
                  void manejarEliminar(comp.id);
                }}
                aria-label={`Eliminar comprobante ${idx + 1}`}
                className="absolute right-1.5 top-1.5 rounded-full bg-background/90 p-1 text-foreground shadow-sm hover:bg-destructive hover:text-destructive-foreground"
              >
                <X className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            ) : null}
          </div>
        ))}
      </div>
    </div>
  );
}

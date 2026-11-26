"use client";

import { useState } from "react";
import { Archive, Trash2 } from "lucide-react";
import type { UsuarioDto } from "../../contracts";
import { Button } from "@/shared/presentation/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/shared/presentation/ui/card";
import { ModalEliminarCuenta } from "./modal-eliminar-cuenta";

export function ZonaEliminarMiCuenta({ usuario }: { usuario: UsuarioDto }) {
  const [open, setOpen] = useState(false);
  const [modo, setModo] = useState<"soft" | "hard">("soft");

  return (
    <>
      <Card className="border-destructive/30">
        <CardHeader>
          <CardTitle className="text-destructive">Zona de peligro</CardTitle>
          <CardDescription>
            Al eliminar o dar de baja tu cuenta se cerrará tu sesión inmediatamente en todos los dispositivos.
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-xs leading-relaxed text-muted-foreground">
            Puedes elegir entre dar de baja conservando tu historial operativo o eliminar tu registro de forma definitiva.
          </p>
          <div className="flex shrink-0 flex-col gap-2 sm:flex-row sm:items-center">
            <Button
              type="button"
              variant="outline"
              onClick={() => {
                setModo("soft");
                setOpen(true);
              }}
              className="w-full sm:w-auto"
            >
              <Archive className="size-4 shrink-0 text-primary" aria-hidden="true" />
              <span>Dar de baja mi cuenta</span>
            </Button>
            <Button
              type="button"
              variant="destructive"
              onClick={() => {
                setModo("hard");
                setOpen(true);
              }}
              className="w-full sm:w-auto"
            >
              <Trash2 className="size-4 shrink-0" aria-hidden="true" />
              <span>Eliminar mi cuenta</span>
            </Button>
          </div>
        </CardContent>
      </Card>

      <ModalEliminarCuenta
        open={open}
        email={usuario.email}
        modo={modo}
        onCambiarModo={setModo}
        onClose={() => {
          setModo("soft");
          setOpen(false);
        }}
      />
    </>
  );
}

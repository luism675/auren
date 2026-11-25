"use client";

import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { FormularioCliente } from "../components/formulario-cliente";

export function NuevoClientePage() {
  return (
    <div className="table-scroll w-full space-y-6 pb-6 md:h-full md:overflow-y-auto md:pr-1">
      <div className="space-y-3">
        <Link
          href="/clientes"
          className="group inline-flex items-center gap-1.5 rounded-lg text-sm font-medium text-muted-foreground transition-[color,transform] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] active:scale-[0.97] [@media(hover:hover)_and_(pointer:fine)]:hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <ArrowLeft className="h-4 w-4 transition-transform duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] [@media(hover:hover)_and_(pointer:fine)]:group-hover:-translate-x-0.5" />
          <span>Volver a clientes</span>
        </Link>

        <div className="space-y-1">
          <h1 className="text-2xl font-semibold tracking-[-0.02em] text-foreground sm:text-[28px]">
            Crear cliente
          </h1>
          <p className="max-w-2xl text-sm text-muted-foreground">
            Registra los datos del cliente y su sede principal para poder programar citas.
          </p>
        </div>
      </div>

      <FormularioCliente />
    </div>
  );
}

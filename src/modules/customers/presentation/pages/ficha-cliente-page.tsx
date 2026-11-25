"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { ArrowLeft, Building2, MessageCircle, Ticket, User } from "lucide-react";
import { ApiError } from "@/shared/presentation/api-client";
import { formatFecha, whatsappUrl } from "@/shared/presentation/format";
import { Badge } from "@/shared/presentation/ui/badge";
import { buttonVariants } from "@/shared/presentation/ui/button";
import { Card, CardContent } from "@/shared/presentation/ui/card";
import { Skeleton } from "@/shared/presentation/ui/skeleton";
import { cn } from "@/shared/presentation/ui/utils";
import type { ClienteResumenDto } from "../../contracts";
import { FormularioFichaCliente } from "../components/formulario-ficha-cliente";
import { useCliente } from "../hooks/use-clientes";

const VOLVER_CLASS =
  "group inline-flex items-center gap-1.5 rounded-lg text-sm font-medium text-muted-foreground transition-[color,transform] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] active:scale-[0.97] [@media(hover:hover)_and_(pointer:fine)]:hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring";

function nombreParaMostrar(c: ClienteResumenDto): string {
  if (c.tipo === "EMPRESA") return c.nombre.trim() || c.razonSocial?.trim() || "Empresa sin nombre";
  return `${c.nombre} ${c.apellido ?? ""}`.trim();
}

function Dato({ etiqueta, children }: { etiqueta: string; children: React.ReactNode }) {
  return (
    <div className="rounded-xl border border-border bg-surface-subtle/40 px-3 py-2">
      <p className="text-[11px] font-medium text-muted-foreground">{etiqueta}</p>
      <div className="mt-0.5 text-sm font-semibold text-foreground">{children}</div>
    </div>
  );
}

function Resumen({ cliente }: { cliente: ClienteResumenDto }) {
  const esEmpresa = cliente.tipo === "EMPRESA";
  const Icon = esEmpresa ? Building2 : User;
  const waHref = whatsappUrl(cliente.telefono);

  return (
    <div className="space-y-4">
      <div className="space-y-1">
        <div className="flex flex-wrap items-center gap-2">
          <h1 className="text-2xl font-semibold tracking-[-0.02em] text-foreground sm:text-[28px]">
            {nombreParaMostrar(cliente)}
          </h1>
          <Badge variant={esEmpresa ? "info" : "neutral"}>
            <Icon className="h-3 w-3 shrink-0" aria-hidden="true" />
            <span>{esEmpresa ? "Empresa" : "Persona"}</span>
          </Badge>
          <Badge variant={cliente.aceptaContacto ? "success" : "neutral"} dot>
            {cliente.aceptaContacto ? "Ley 1581 OK" : "Sin consentimiento"}
          </Badge>
        </div>
        <p className="max-w-2xl text-sm text-muted-foreground">
          Consulta y edita la información del cliente y sus sedes.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <Dato etiqueta="Teléfono / WhatsApp">
          {waHref !== "#" ? (
            <a
              href={waHref}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 tabular-nums hover:text-primary"
            >
              <MessageCircle className="h-3.5 w-3.5 text-success" aria-hidden="true" />
              <span>{cliente.telefono}</span>
            </a>
          ) : (
            <span className="tabular-nums">{cliente.telefono || "—"}</span>
          )}
        </Dato>
        <Dato etiqueta="Código referido">
          <span className="inline-flex items-center gap-1.5 font-mono">
            <Ticket className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
            {cliente.codigoReferido || "—"}
          </span>
        </Dato>
        <Dato etiqueta="Cliente desde">{formatFecha(cliente.createdAt)}</Dato>
      </div>
    </div>
  );
}

function Cargando() {
  return (
    <div className="space-y-4" aria-busy="true" aria-label="Cargando cliente">
      <Skeleton className="h-8 w-64 rounded-lg" />
      {[0, 1].map((i) => (
        <Card key={i}>
          <CardContent className="space-y-3 pt-6">
            <Skeleton className="h-4 w-40 rounded" />
            <Skeleton className="h-10 w-full rounded-xl" />
            <Skeleton className="h-10 w-full rounded-xl" />
          </CardContent>
        </Card>
      ))}
    </div>
  );
}

export function FichaClientePage() {
  const { id } = useParams<{ id: string }>();
  const { data, isLoading, error } = useCliente(id);
  const noEncontrado = error instanceof ApiError && error.status === 404;

  return (
    <div className="table-scroll w-full space-y-6 pb-6 md:h-full md:overflow-y-auto md:pr-1">
      <Link href="/clientes" className={VOLVER_CLASS}>
        <ArrowLeft className="h-4 w-4 transition-transform duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] [@media(hover:hover)_and_(pointer:fine)]:group-hover:-translate-x-0.5" />
        <span>Volver a clientes</span>
      </Link>

      {isLoading ? <Cargando /> : null}

      {error ? (
        <Card>
          <CardContent className="space-y-3 pt-6">
            <p role="alert" className="text-sm text-foreground">
              {noEncontrado
                ? "No encontramos este cliente."
                : "No pudimos cargar el cliente. Intenta de nuevo."}
            </p>
            <Link
              href="/clientes"
              className={cn(buttonVariants({ variant: "outline", size: "sm" }))}
            >
              Ir al listado
            </Link>
          </CardContent>
        </Card>
      ) : null}

      {data ? (
        <div className="space-y-6 transition-[opacity,transform] duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] starting:translate-y-1.5 starting:opacity-0 motion-reduce:starting:translate-y-0">
          <Resumen cliente={data} />
          <FormularioFichaCliente key={data.id} cliente={data} />
        </div>
      ) : null}
    </div>
  );
}
